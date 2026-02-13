package handlers

import (
	"backend/pkg/response"
	"os"

	"github.com/gin-gonic/gin"
)

type ImageHandler struct {
	uploadDir string
}

func NewImageHandler(uploadDir string) *ImageHandler {
	return &ImageHandler{uploadDir: uploadDir}
}

func (h *ImageHandler) List(c *gin.Context) {
	files, err := os.ReadDir(h.uploadDir)
	if err != nil {
		response.InternalError(c, "无法读取图片目录")
		return
	}

	var images []string
	for _, file := range files {
		if !file.IsDir() {
			images = append(images, file.Name())
		}
	}

	response.Success(c, images)
}

func (h *ImageHandler) Delete(c *gin.Context) {
	filename := c.Param("filename")
	filepath := h.uploadDir + "/" + filename

	if _, err := os.Stat(filepath); os.IsNotExist(err) {
		response.NotFound(c, "图片不存在")
		return
	}

	if err := os.Remove(filepath); err != nil {
		response.InternalError(c, "删除失败")
		return
	}

	response.Success(c, gin.H{"message": "图片已删除"})
}
