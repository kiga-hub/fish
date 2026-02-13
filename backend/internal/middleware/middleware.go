package middleware

import (
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func CORS() gin.HandlerFunc {
	return cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	})
}

func Logger() gin.LoggerConfig {
	return gin.LoggerConfig{
		SkipPaths: []string{"/health"},
	}
}

func Recovery() gin.RecoveryFunc {
	return func(c *gin.Context, recovered interface{}) {
		c.AbortWithStatusJSON(500, gin.H{
			"code":    500,
			"message": "Internal server error",
		})
	}
}
