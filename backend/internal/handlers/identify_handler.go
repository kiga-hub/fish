package handlers

import (
	"backend/internal/services"
	"backend/pkg/response"

	"github.com/gin-gonic/gin"
)

type IdentifyHandler struct {
	service *services.IdentifyService
}

func NewIdentifyHandler(service *services.IdentifyService) *IdentifyHandler {
	return &IdentifyHandler{service: service}
}

func (h *IdentifyHandler) Identify(c *gin.Context) {
	result := h.service.Identify()
	response.Success(c, result)
}
