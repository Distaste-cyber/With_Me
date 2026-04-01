package tools

import (
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type DatabaseInterface interface {
	DB() *gorm.DB
}

type database struct {
	db *gorm.DB
}

// 👇 THIS METHOD IS REQUIRED
func (d *database) DB() *gorm.DB {
	return d.db
}

func NewDatabase(dbURL string) (DatabaseInterface, error) {
	db, err := gorm.Open(postgres.Open(dbURL), &gorm.Config{})
	if err != nil {
		log.Println(err)
		return nil, err
	}

	if err := db.AutoMigrate(&User{}, &Post{}, &Reaction{}); err != nil {
		log.Println(err)
		return nil, err
	}

	return &database{db: db}, nil
}
