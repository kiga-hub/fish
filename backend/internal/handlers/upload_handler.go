package handlers

import (
	"backend/pkg/response"
	"fmt"
	"io"
	"math/rand"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type UploadHandler struct {
	uploadDir string
}

func NewUploadHandler(uploadDir string) *UploadHandler {
	// Create upload directory if not exists
	os.MkdirAll(uploadDir, 0755)
	return &UploadHandler{uploadDir: uploadDir}
}

func (h *UploadHandler) Upload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		response.ValidationError(c, "请选择要上传的文件")
		return
	}

	ext := strings.ToLower(filepath.Ext(file.Filename))
	allowedExts := map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true}
	if !allowedExts[ext] {
		response.ValidationError(c, fmt.Sprintf("不支持的文件格式 %s，请上传 JPG, PNG, GIF 或 WebP 格式", ext))
		return
	}

	if file.Size > 5*1024*1024 {
		response.ValidationError(c, "文件大小不能超过 5MB")
		return
	}

	if err := os.MkdirAll(h.uploadDir, 0755); err != nil {
		response.InternalError(c, fmt.Sprintf("无法创建上传目录: %v", err))
		return
	}

	rand.Seed(time.Now().UnixNano())
	randomStr := fmt.Sprintf("%d%d", time.Now().UnixNano(), rand.Intn(10000))
	filename := fmt.Sprintf("%s%s", randomStr, ext)
	filepath := filepath.Join(h.uploadDir, filename)

	src, err := file.Open()
	if err != nil {
		response.InternalError(c, fmt.Sprintf("无法读取上传文件: %v", err))
		return
	}
	defer src.Close()

	dst, err := os.Create(filepath)
	if err != nil {
		response.InternalError(c, fmt.Sprintf("无法保存文件: %v", err))
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		response.InternalError(c, fmt.Sprintf("文件保存失败: %v", err))
		return
	}

	baseURL := "http://localhost:3001"
	url := fmt.Sprintf("%s/uploads/%s", baseURL, filename)

	response.Success(c, gin.H{
		"url":      url,
		"filename": filename,
	})
}

func (h *UploadHandler) ServeUpload(c *gin.Context) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Fprintf(os.Stderr, "ServeUpload PANIC: %v\n", r)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Internal server error"})
		}
	}()

	filename := c.Param("filename")
	filepath := filepath.Join(h.uploadDir, filename)

	// Debug log to stderr
	fmt.Fprintf(os.Stderr, "ServeUpload DEBUG: uploadDir=%s, filename=%s, filepath=%s\n", h.uploadDir, filename, filepath)
	fmt.Fprintf(os.Stderr, "File exists: %v\n", fileExists(filepath))

	if !fileExists(filepath) {
		c.JSON(http.StatusNotFound, gin.H{"error": "文件不存在"})
		return
	}

	c.File(filepath)
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}
