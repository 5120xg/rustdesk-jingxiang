package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestBrowserOriginChecks(t *testing.T) {
	for _, tt := range []struct {
		host, origin, fetch string
		allow               bool
	}{
		{"panel.example.test", "https://panel.example.test", "same-origin", true},
		{"panel.example.test", "https://other.example.test", "same-site", false},
		{"panel.example.test", "https://other.example.test", "", false},
		{"panel.example.test", "", "cross-site", false},
		{"panel.example.test", "http://panel.example.test", "same-origin", false},
		{"panel.example.test", "null", "", false},
		{"localhost:8090", "http://localhost:8090", "same-origin", true},
		{"localhost:8090", "http://localhost:9080", "", false},
	} {
		r := httptest.NewRequest("POST", "http://"+tt.host+"/api/admin/login", nil)
		r.Header.Set("Origin", tt.origin)
		r.Header.Set("Sec-Fetch-Site", tt.fetch)
		if got := SameAdminOrigin(r); got != tt.allow {
			t.Errorf("%s from %s (%s): got %v", tt.host, tt.origin, tt.fetch, got)
		}
	}
}

func TestCookieScopeAndLegacyCredential(t *testing.T) {
	for _, host := range []string{"panel.example.test", "127.0.0.1:8090"} {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Request = httptest.NewRequest("GET", "http://"+host+"/api/admin/user/current", nil)
		SetAdminCookie(c, "fixture", 0)
		got := w.Result().Cookies()[0]
		if !got.HttpOnly || got.Path != "/api/admin" || got.SameSite != http.SameSiteLaxMode || got.Secure != (host == "panel.example.test") {
			t.Fatalf("unexpected cookie settings for %s", host)
		}
		c.Request.AddCookie(got)
		c.Request.Header.Set("api-token", "legacy-fixture")
		if value, cookie := AdminCredential(c); value != "legacy-fixture" || cookie {
			t.Fatal("legacy auth changed")
		}
		c.Request.Header.Set(browserSessionHeader, "cookie")
		if value, cookie := AdminCredential(c); value != "fixture" || !cookie {
			t.Fatal("cookie opt-in failed")
		}
		c.Request.Header.Set("Origin", "https://other.example.test")
		if value, cookie := AdminCredential(c); value != "" || !cookie {
			t.Fatal("foreign origin was accepted")
		}
	}
}
