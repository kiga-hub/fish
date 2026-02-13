package services

import (
	"backend/internal/models"
	"backend/internal/repository"
	"math"
)

type CategoryService struct {
	repo *repository.CategoryRepository
}

func NewCategoryService(repo *repository.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

func (s *CategoryService) GetAll(page, limit int, search string) (*models.PaginatedResponse, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	categories, total, err := s.repo.FindAll(page, limit, search)
	if err != nil {
		return nil, err
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))

	return &models.PaginatedResponse{
		Data: categories,
		Pagination: models.Pagination{
			Page:       page,
			Limit:      limit,
			Total:      total,
			TotalPages: totalPages,
		},
	}, nil
}

func (s *CategoryService) Create(category *models.FishCategory) error {
	return s.repo.Create(category)
}

func (s *CategoryService) Update(category *models.FishCategory) error {
	return s.repo.Update(category)
}

func (s *CategoryService) Delete(id int) error {
	return s.repo.Delete(id)
}

func (s *CategoryService) GetByID(id int) (*models.FishCategory, error) {
	return s.repo.FindByID(id)
}

func (s *CategoryService) Seed(categories []models.FishCategory) error {
	return s.repo.SeedIfEmpty(categories)
}
