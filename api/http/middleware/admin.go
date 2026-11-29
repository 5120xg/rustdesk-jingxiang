package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/lejianwen/rustdesk-api/v2/http/response"
	"github.com/lejianwen/rustdesk-api/v2/service"
)

func BackendUserAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !RequireBrowserOrigin(c) {
			return
		}
		token, cookie := AdminCredential(c)
		deny := func() {
			if cookie {
				if token != "" {
					SetAdminCookie(c, "", -1)
				}
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "admin_session_required"})
				return
			}
			response.Fail(c, 403, response.TranslateMsg(c, "NeedLogin"))
			c.Abort()
		}
		if token == "" {
			deny()
			return
		}
		user, ut := service.AllService.UserService.InfoByAccessToken(token)
		if user.Id == 0 {
			deny()
			return
		}
		if !service.AllService.UserService.CheckUserEnable(user) {
			if cookie {
				deny()
			} else {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			}
			return
		}
		c.Set("curUser", user)
		c.Set("token", token)
		c.Set(CookieAuthContext, cookie)
		if cookie {
			c.Header("Cache-Control", "no-store")
		}
		service.AllService.UserService.AutoRefreshAccessToken(ut)
		c.Next()
	}
}
