package middleware

import (
	"net/http"
	"net/url"
	"strings"

	"github.com/gin-gonic/gin"
)

const (
	adminCookie          = "rd_admin_session"
	browserSessionHeader = "X-RustDesk-Admin-Session"
	CookieAuthContext    = "adminCookieAuth"
)

// WantsBrowserSession is an explicit opt-in; existing API clients keep using their token headers.
func WantsBrowserSession(r *http.Request) bool {
	return r.Header.Get(browserSessionHeader) == "cookie"
}

func browserLoopback(host string) bool {
	u, err := url.Parse("http://" + host)
	if err != nil || u.User != nil || u.Host != host || u.Path != "" || u.RawQuery != "" || u.Fragment != "" {
		return false
	}
	switch strings.ToLower(u.Hostname()) {
	case "localhost", "127.0.0.1", "::1":
		return true
	default:
		return false
	}
}

// Origin/Fetch Metadata are checked on reads as well as writes because the native API supports CORS.
func SameAdminOrigin(r *http.Request) bool {
	if site := r.Header.Get("Sec-Fetch-Site"); site != "" && site != "same-origin" {
		return false
	}
	origin := r.Header.Get("Origin")
	if origin == "" {
		return true
	}
	u, err := url.Parse(origin)
	if err != nil || u.User != nil || u.Path != "" || u.RawQuery != "" || u.Fragment != "" ||
		!strings.EqualFold(u.Host, r.Host) {
		return false
	}
	return u.Scheme == "https" || (u.Scheme == "http" && r.TLS == nil && browserLoopback(r.Host))
}

// BrowserSessionOnly is used on routes that create a cookie, including OIDC completion.
func BrowserSessionOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		if WantsBrowserSession(c.Request) && !SameAdminOrigin(c.Request) {
			c.AbortWithStatus(http.StatusForbidden)
			return
		}
		c.Next()
	}
}

func AdminCredential(c *gin.Context) (string, bool) {
	if !WantsBrowserSession(c.Request) {
		return c.GetHeader("api-token"), false
	}
	if !SameAdminOrigin(c.Request) {
		return "", true
	}
	value, err := c.Cookie(adminCookie)
	if err != nil {
		return "", true
	}
	return value, true
}

func SetAdminCookie(c *gin.Context, value string, maxAge int) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name: adminCookie, Value: value, Path: "/api/admin", MaxAge: maxAge,
		HttpOnly: true, Secure: c.Request.TLS != nil || !browserLoopback(c.Request.Host),
		SameSite: http.SameSiteLaxMode,
	})
	c.Header("Cache-Control", "no-store")
}

func RequireBrowserOrigin(c *gin.Context) bool {
	if WantsBrowserSession(c.Request) && !SameAdminOrigin(c.Request) {
		c.AbortWithStatus(http.StatusForbidden)
		return false
	}
	return true
}
