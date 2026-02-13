package services

import (
	"backend/internal/models"
	"backend/internal/repository"
)

type CareGuideService struct {
	repo *repository.CareGuideRepository
}

func NewCareGuideService(repo *repository.CareGuideRepository) *CareGuideService {
	return &CareGuideService{repo: repo}
}

func (s *CareGuideService) GetByFish(fish string) (*models.CareGuide, error) {
	return s.repo.FindByFish(fish)
}

func (s *CareGuideService) CreateOrUpdate(guide *models.CareGuide) error {
	return s.repo.Upsert(guide)
}

func (s *CareGuideService) Seed(guides map[string]models.CareGuide) error {
	return s.repo.SeedIfEmpty(guides)
}
