package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestBoundedList(t *testing.T) {
	r := gin.New()
	r.GET("/list", BoundedList(), func(c *gin.Context) { c.Status(http.StatusOK) })
	for _, tt := range []struct {
		qs     string
		status int
	}{
		{"", 200}, {"?page=0&page_size=0", 200}, {"?page=4&page_size=100", 200},
		{"?page_size=1000000", 400}, {"?page=100001", 400}, {"?page=-1", 400}, {"?page_size=text", 400},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", "/list"+tt.qs, nil))
		if w.Code != tt.status {
			t.Errorf("%s: got %d; want %d", tt.qs, w.Code, tt.status)
		}
	}
}
