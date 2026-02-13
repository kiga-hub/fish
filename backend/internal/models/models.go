package models

import "time"

type FishCategory struct {
	ID          int       `json:"id" gorm:"primaryKey;autoIncrement"`
	Name        string    `json:"name" gorm:"size:255;not null"`
	Description string    `json:"description" gorm:"type:text"`
	ImageURL    string    `json:"imageUrl" gorm:"size:500"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type WaterParams struct {
	PH      string `json:"pH"`
	Ammonia string `json:"ammonia"`
	Nitrite string `json:"nitrite"`
	Nitrate string `json:"nitrate"`
}

type CareGuide struct {
	Fish        string      `json:"fish"`
	TankSize    string      `json:"tankSize"`
	Filter      string      `json:"filter"`
	WaterParams WaterParams `json:"waterParams"`
	Feeding     string      `json:"feeding"`
	Breeding    string      `json:"breeding"`
	Oxygenation string      `json:"oxygenation"`
}

type IdentifyResponse struct {
	Identified string `json:"identified"`
}

type PaginationParams struct {
	Page   int    `form:"page" binding:"min=1"`
	Limit  int    `form:"limit" binding:"min=1,max=100"`
	Search string `form:"search"`
}

type PaginatedResponse struct {
	Data       interface{} `json:"data"`
	Pagination Pagination  `json:"pagination"`
}

type Pagination struct {
	Page       int `json:"page"`
	Limit      int `json:"limit"`
	Total      int `json:"total"`
	TotalPages int `json:"totalPages"`
}
