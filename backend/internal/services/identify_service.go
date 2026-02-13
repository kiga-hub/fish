package services

import "backend/internal/models"

type IdentifyService struct{}

func NewIdentifyService() *IdentifyService {
	return &IdentifyService{}
}

func (s *IdentifyService) Identify() *models.IdentifyResponse {
	return &models.IdentifyResponse{
		Identified: "金鱼",
	}
}
