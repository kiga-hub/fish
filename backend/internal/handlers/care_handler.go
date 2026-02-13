package handlers

import (
	"backend/internal/models"
	"backend/internal/services"
	"backend/pkg/response"

	"github.com/gin-gonic/gin"
)

type CareGuideHandler struct {
	service *services.CareGuideService
}

func NewCareGuideHandler(service *services.CareGuideService) *CareGuideHandler {
	return &CareGuideHandler{service: service}
}

func (h *CareGuideHandler) GetByFish(c *gin.Context) {
	fish := c.Param("fish")

	guide, err := h.service.GetByFish(fish)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	if guide == nil {
		response.NotFound(c, "Care guide not found")
		return
	}

	response.Success(c, guide)
}

func (h *CareGuideHandler) CreateOrUpdate(c *gin.Context) {
	var guide models.CareGuide
	if err := c.ShouldBindJSON(&guide); err != nil {
		response.ValidationError(c, err.Error())
		return
	}

	if err := h.service.CreateOrUpdate(&guide); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.Created(c, guide)
}
