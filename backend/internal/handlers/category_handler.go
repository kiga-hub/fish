package handlers

import (
	"backend/internal/models"
	"backend/internal/services"
	"backend/pkg/response"
	"strconv"

	"github.com/gin-gonic/gin"
)

type CategoryHandler struct {
	service *services.CategoryService
}

func NewCategoryHandler(service *services.CategoryService) *CategoryHandler {
	return &CategoryHandler{service: service}
}

func (h *CategoryHandler) GetAll(c *gin.Context) {
	var params models.PaginationParams
	if err := c.ShouldBindQuery(&params); err != nil {
		params.Page = 1
		params.Limit = 10
	}

	result, err := h.service.GetAll(params.Page, params.Limit, params.Search)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.Success(c, result)
}

func (h *CategoryHandler) Create(c *gin.Context) {
	var category models.FishCategory
	if err := c.ShouldBindJSON(&category); err != nil {
		response.ValidationError(c, err.Error())
		return
	}

	if err := h.service.Create(&category); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	// Fetch created category from database
	createdCategory, err := h.service.GetByID(category.ID)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}
	if createdCategory == nil {
		response.InternalError(c, "Failed to fetch created category")
		return
	}

	response.Created(c, createdCategory)
}

func (h *CategoryHandler) Update(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		response.ValidationError(c, "Invalid ID")
		return
	}

	var category models.FishCategory
	category.ID = id
	if err := c.ShouldBindJSON(&category); err != nil {
		response.ValidationError(c, err.Error())
		return
	}

	if err := h.service.Update(&category); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	// Fetch updated category from database
	updatedCategory, err := h.service.GetByID(id)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}
	if updatedCategory == nil {
		response.NotFound(c, "Category not found")
		return
	}

	response.Success(c, updatedCategory)
}

func (h *CategoryHandler) Delete(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		response.ValidationError(c, "Invalid ID")
		return
	}

	if err := h.service.Delete(id); err != nil {
		response.InternalError(c, err.Error())
		return
	}

	response.Success(c, gin.H{"message": "Category deleted"})
}

func (h *CategoryHandler) GetByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		response.ValidationError(c, "Invalid ID")
		return
	}

	category, err := h.service.GetByID(id)
	if err != nil {
		response.InternalError(c, err.Error())
		return
	}

	if category == nil {
		response.NotFound(c, "Category not found")
		return
	}

	response.Success(c, category)
}
