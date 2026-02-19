package tools

import (
	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Username string
	Email    string `gorm:"unique;not null"`
	Hash     string
	Posts    []Post
}

type Post struct {
	gorm.Model
	Title      string
	MediaTitle string
	MediaLink  string
	MediaImage string
	Body       string `gorm:"type:text"`
	Rating     string
	UserID     uint
	Author     User `gorm:"foreignKey:UserID"`
}

// func (d *mockDB) GetUserLoginDetails(username string) *LoginDetails {
// 	time.Sleep(time.Second * 1)

// 	var clientData = LoginDetails{}
// 	clientData, ok := mockLoginDetails[username]

// 	if !ok {
// 		return nil
// 	}

// 	return &clientData
// }

// func (d *mockDB) GetUserCoins(username string) *CoinDetails {
// 	time.Sleep(time.Second * 1)

// 	var clientData = CoinDetails{}
// 	clientData, ok := mockCoinDetails[username]

// 	if !ok {
// 		return nil
// 	}

// 	return &clientData
// }

// func (d *mockDB) SetupDatabase() error {
// 	return nil
// }
