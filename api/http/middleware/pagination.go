package middleware

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// BoundedList bounds external list queries while preserving defaults for omitted or zero values.
func BoundedList() gin.HandlerFunc {
	return func(c *gin.Context) {
		for _, field := range []struct {
			name string
			max  uint64
		}{{"page", 100000}, {"page_size", 500}} {
			if input := c.Query(field.name); input != "" {
				value, err := strconv.ParseUint(input, 10, 32)
				if err != nil || value > field.max {
					c.AbortWithStatusJSON(http.StatusBadRequest, gin.H{"error": "invalid_pagination", "field": field.name, "maximum": field.max})
					return
				}
			}
		}
		c.Next()
	}
}
