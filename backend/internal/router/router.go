package router

import (
	"backend/internal/handlers"
	"backend/internal/middleware"
	"os"

	"github.com/gin-gonic/gin"
)

func Setup(categoryHandler *handlers.CategoryHandler, careHandler *handlers.CareGuideHandler, identifyHandler *handlers.IdentifyHandler, uploadHandler *handlers.UploadHandler, imageHandler *handlers.ImageHandler) *gin.Engine {
	r := gin.New()

	r.Use(middleware.CORS())
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Serve uploads directory as static files
	r.Static("/uploads", GetUploadDir())

	api := r.Group("/api")
	{
		api.GET("/categories", categoryHandler.GetAll)
		api.POST("/categories", categoryHandler.Create)
		api.GET("/categories/:id", categoryHandler.GetByID)
		api.PUT("/categories/:id", categoryHandler.Update)
		api.DELETE("/categories/:id", categoryHandler.Delete)

		api.GET("/care/:fish", careHandler.GetByFish)
		api.POST("/care", careHandler.CreateOrUpdate)

		api.POST("/identify", identifyHandler.Identify)
		api.POST("/upload", uploadHandler.Upload)
		api.GET("/images", imageHandler.List)
		api.DELETE("/images/:filename", imageHandler.Delete)
	}

	return r
}

func GetUploadDir() string {
	dir := os.Getenv("UPLOAD_DIR")
	if dir == "" {
		// Use absolute path to backend directory
		dir = "/home/workspace/fish/backend/uploads"
	}
	return dir
}
