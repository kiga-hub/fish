package repository

import (
	"backend/internal/models"
	"database/sql"
	"fmt"
	"time"
)

type CategoryRepository struct {
	db *sql.DB
}

func NewCategoryRepository(db *sql.DB) *CategoryRepository {
	return &CategoryRepository{db: db}
}

func (r *CategoryRepository) CreateTable() error {
	query := `
	CREATE TABLE IF NOT EXISTS categories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		description TEXT,
		image_url TEXT,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	)`
	_, err := r.db.Exec(query)
	return err
}

func (r *CategoryRepository) Migrate() error {
	if err := r.CreateTable(); err != nil {
		return fmt.Errorf("failed to create categories table: %w", err)
	}

	_, _ = r.db.Exec("ALTER TABLE categories ADD COLUMN image_url TEXT DEFAULT ''")
	_, _ = r.db.Exec("ALTER TABLE categories ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP")
	_, _ = r.db.Exec("ALTER TABLE categories ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP")
	return nil
}

func (r *CategoryRepository) FindAll(page, limit int, search string) ([]models.FishCategory, int, error) {
	offset := (page - 1) * limit

	var count int
	var query string
	var args []interface{}

	if search != "" {
		countQuery := "SELECT COUNT(*) FROM categories WHERE name LIKE ?"
		if err := r.db.QueryRow(countQuery, "%"+search+"%").Scan(&count); err != nil {
			return nil, 0, err
		}

		query = "SELECT id, name, description, image_url, created_at, updated_at FROM categories WHERE name LIKE ? LIMIT ? OFFSET ?"
		args = []interface{}{"%" + search + "%", limit, offset}
	} else {
		countQuery := "SELECT COUNT(*) FROM categories"
		err := r.db.QueryRow(countQuery).Scan(&count)
		if err != nil {
			return nil, 0, err
		}

		query = "SELECT id, name, description, image_url, created_at, updated_at FROM categories LIMIT ? OFFSET ?"
		args = []interface{}{limit, offset}
	}

	rows, err := r.db.Query(query, args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var categories []models.FishCategory
	for rows.Next() {
		var cat models.FishCategory
		var imageURL sql.NullString
		var createdAt, updatedAt sql.NullTime

		err := rows.Scan(&cat.ID, &cat.Name, &cat.Description, &imageURL, &createdAt, &updatedAt)
		if err != nil {
			return nil, 0, err
		}

		cat.ImageURL = imageURL.String
		if createdAt.Valid {
			cat.CreatedAt = createdAt.Time
		}
		if updatedAt.Valid {
			cat.UpdatedAt = updatedAt.Time
		}

		categories = append(categories, cat)
	}

	return categories, count, nil
}

func (r *CategoryRepository) Create(category *models.FishCategory) error {
	query := `
	INSERT INTO categories (name, description, image_url, created_at, updated_at)
	VALUES (?, ?, ?, ?, ?)`

	result, err := r.db.Exec(query, category.Name, category.Description, category.ImageURL, time.Now(), time.Now())
	if err != nil {
		return err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return err
	}

	category.ID = int(id)
	category.CreatedAt = time.Now()
	category.UpdatedAt = time.Now()

	return nil
}

func (r *CategoryRepository) Update(category *models.FishCategory) error {
	query := `
	UPDATE categories SET name = ?, description = ?, image_url = ?, updated_at = ?
	WHERE id = ?`

	_, err := r.db.Exec(query, category.Name, category.Description, category.ImageURL, time.Now(), category.ID)
	if err != nil {
		return err
	}

	category.UpdatedAt = time.Now()
	return nil
}

func (r *CategoryRepository) Delete(id int) error {
	query := "DELETE FROM categories WHERE id = ?"
	_, err := r.db.Exec(query, id)
	return err
}

func (r *CategoryRepository) FindByID(id int) (*models.FishCategory, error) {
	query := "SELECT id, name, description, image_url, created_at, updated_at FROM categories WHERE id = ?"

	var cat models.FishCategory
	var imageURL sql.NullString
	var createdAt, updatedAt sql.NullTime

	err := r.db.QueryRow(query, id).Scan(&cat.ID, &cat.Name, &cat.Description, &imageURL, &createdAt, &updatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	cat.ImageURL = imageURL.String
	if createdAt.Valid {
		cat.CreatedAt = createdAt.Time
	}
	if updatedAt.Valid {
		cat.UpdatedAt = updatedAt.Time
	}

	return &cat, nil
}

func (r *CategoryRepository) SeedIfEmpty(categories []models.FishCategory) error {
	var count int
	err := r.db.QueryRow("SELECT COUNT(*) FROM categories").Scan(&count)
	if err != nil {
		return err
	}

	if count == 0 {
		for _, cat := range categories {
			if err := r.Create(&cat); err != nil {
				return err
			}
		}
	}

	return nil
}
