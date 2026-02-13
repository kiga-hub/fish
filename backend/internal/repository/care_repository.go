package repository

import (
	"backend/internal/models"
	"database/sql"
)

type CareGuideRepository struct {
	db *sql.DB
}

func NewCareGuideRepository(db *sql.DB) *CareGuideRepository {
	return &CareGuideRepository{db: db}
}

func (r *CareGuideRepository) CreateTable() error {
	query := `
	CREATE TABLE IF NOT EXISTS care_guides (
		fish TEXT PRIMARY KEY,
		tank_size TEXT,
		filter TEXT,
		ph TEXT,
		ammonia TEXT,
		nitrite TEXT,
		nitrate TEXT,
		feeding TEXT,
		breeding TEXT,
		oxygenation TEXT
	)`
	_, err := r.db.Exec(query)
	return err
}

func (r *CareGuideRepository) FindByFish(fish string) (*models.CareGuide, error) {
	query := `
	SELECT fish, tank_size, filter, ph, ammonia, nitrite, nitrate, feeding, breeding, oxygenation
	FROM care_guides WHERE fish = ?`

	var guide models.CareGuide
	err := r.db.QueryRow(query, fish).Scan(
		&guide.Fish, &guide.TankSize, &guide.Filter,
		&guide.WaterParams.PH, &guide.WaterParams.Ammonia,
		&guide.WaterParams.Nitrite, &guide.WaterParams.Nitrate,
		&guide.Feeding, &guide.Breeding, &guide.Oxygenation,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &guide, nil
}

func (r *CareGuideRepository) Upsert(guide *models.CareGuide) error {
	query := `
	INSERT OR REPLACE INTO care_guides (fish, tank_size, filter, ph, ammonia, nitrite, nitrate, feeding, breeding, oxygenation)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

	_, err := r.db.Exec(query,
		guide.Fish, guide.TankSize, guide.Filter,
		guide.WaterParams.PH, guide.WaterParams.Ammonia,
		guide.WaterParams.Nitrite, guide.WaterParams.Nitrate,
		guide.Feeding, guide.Breeding, guide.Oxygenation,
	)
	return err
}

func (r *CareGuideRepository) SeedIfEmpty(guides map[string]models.CareGuide) error {
	var count int
	err := r.db.QueryRow("SELECT COUNT(*) FROM care_guides").Scan(&count)
	if err != nil {
		return err
	}

	if count == 0 {
		for _, guide := range guides {
			if err := r.Upsert(&guide); err != nil {
				return err
			}
		}
	}

	return nil
}
