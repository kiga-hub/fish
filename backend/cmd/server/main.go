package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"

	"backend/internal/config"
	"backend/internal/handlers"
	"backend/internal/models"
	"backend/internal/repository"
	"backend/internal/router"
	"backend/internal/services"

	"github.com/gin-gonic/gin"
	_ "github.com/mattn/go-sqlite3"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	db, err := sql.Open("sqlite3", cfg.DBPath)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}

	categoryRepo := repository.NewCategoryRepository(db)
	careRepo := repository.NewCareGuideRepository(db)

	if err := categoryRepo.Migrate(); err != nil {
		log.Fatalf("Failed to migrate categories: %v", err)
	}
	if err := careRepo.CreateTable(); err != nil {
		log.Fatalf("Failed to migrate care guides: %v", err)
	}

	categoryService := services.NewCategoryService(categoryRepo)
	careService := services.NewCareGuideService(careRepo)
	identifyService := services.NewIdentifyService()

	if err := seedData(categoryService, careService); err != nil {
		log.Printf("Warning: Failed to seed data: %v", err)
	}

	categoryHandler := handlers.NewCategoryHandler(categoryService)
	careHandler := handlers.NewCareGuideHandler(careService)
	identifyHandler := handlers.NewIdentifyHandler(identifyService)
	uploadHandler := handlers.NewUploadHandler(router.GetUploadDir())
	imageHandler := handlers.NewImageHandler(router.GetUploadDir())

	if cfg.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := router.Setup(categoryHandler, careHandler, identifyHandler, uploadHandler, imageHandler)

	addr := fmt.Sprintf(":%d", cfg.ServerPort)
	log.Printf("Server starting on %s", addr)

	go func() {
		if err := r.Run(addr); err != nil {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")
}

func seedData(categoryService *services.CategoryService, careService *services.CareGuideService) error {
	categories := []models.FishCategory{
		{ID: 1, Name: "金鱼", Description: "金鱼是一种常见的观赏鱼，色彩鲜艳，体型优雅。", ImageURL: ""},
		{ID: 2, Name: "热带鱼", Description: "热带鱼种类繁多，色彩艳丽，适合水族箱养殖。", ImageURL: ""},
		{ID: 3, Name: "锦鲤", Description: "锦鲤是鲤鱼的一种变种，体色斑斓，深受喜爱。", ImageURL: ""},
		{ID: 4, Name: "斗鱼", Description: "斗鱼性格凶猛，雄鱼有筑巢行为，色彩鲜艳。", ImageURL: ""},
		{ID: 5, Name: "孔雀鱼", Description: "孔雀鱼尾鳍展开如孔雀开屏，色彩绚丽。", ImageURL: ""},
		{ID: 6, Name: "神仙鱼", Description: "神仙鱼体型修长，游姿优雅，适合大型鱼缸。", ImageURL: ""},
		{ID: 7, Name: "龙鱼", Description: "龙鱼是亚洲龙鱼的统称，体型硕大，观赏价值高。", ImageURL: ""},
		{ID: 8, Name: "鹦鹉鱼", Description: "鹦鹉鱼色彩鲜艳，体型独特，深受新人喜爱。", ImageURL: ""},
	}

	if err := categoryService.Seed(categories); err != nil {
		return err
	}

	careGuides := map[string]models.CareGuide{
		"金鱼": {
			Fish:     "金鱼",
			TankSize: "80缸以上",
			Filter:   "底滤或侧滤，建议使用生物过滤",
			WaterParams: models.WaterParams{
				PH:      "7.0-8.0",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<20 mg/L",
			},
			Feeding:     "每天喂食1-2次，适量，主要是鱼食和蔬菜",
			Breeding:    "在春季繁殖，水温18-22°C，注意水质",
			Oxygenation: "使用气泵保持氧气充足，尤其在高温季节",
		},
		"热带鱼": {
			Fish:     "热带鱼",
			TankSize: "60缸以上",
			Filter:   "侧滤或壁挂滤，保持水流温和",
			WaterParams: models.WaterParams{
				PH:      "6.5-7.5",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<10 mg/L",
			},
			Feeding:     "每天喂食1次，主要是鱼食颗粒",
			Breeding:    "根据种类不同，水温26-28°C，准备繁殖箱",
			Oxygenation: "保持水面氧气交换，必要时使用气泵",
		},
		"锦鲤": {
			Fish:     "锦鲤",
			TankSize: "200缸以上",
			Filter:   "大型底滤或池塘过滤系统",
			WaterParams: models.WaterParams{
				PH:      "7.0-8.5",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<30 mg/L",
			},
			Feeding:     "每天喂食2-3次，主要是颗粒饲料和蔬菜",
			Breeding:    "在春季繁殖，水温15-20°C，准备产卵场",
			Oxygenation: "大型鱼缸需要强力氧气供应",
		},
		"斗鱼": {
			Fish:     "斗鱼",
			TankSize: "40缸以上",
			Filter:   "小型侧滤，避免强水流",
			WaterParams: models.WaterParams{
				PH:      "6.0-7.0",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<20 mg/L",
			},
			Feeding:     "每天喂食1次，主要是活饵或颗粒",
			Breeding:    "雄鱼筑巢，水温26-30°C，准备泡沫巢",
			Oxygenation: "斗鱼对氧气需求较高，保持水面清洁",
		},
		"孔雀鱼": {
			Fish:     "孔雀鱼",
			TankSize: "50缸以上",
			Filter:   "小型侧滤或上滤",
			WaterParams: models.WaterParams{
				PH:      "7.0-8.0",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<20 mg/L",
			},
			Feeding:     "每天喂食1-2次，主要是鱼食和蔬菜",
			Breeding:    "繁殖力强，水温24-26°C，注意雌雄比例",
			Oxygenation: "保持水质清洁，自然氧气交换",
		},
		"神仙鱼": {
			Fish:     "神仙鱼",
			TankSize: "150缸以上",
			Filter:   "大型侧滤，保持水流稳定",
			WaterParams: models.WaterParams{
				PH:      "6.5-7.5",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<15 mg/L",
			},
			Feeding:     "每天喂食1次，主要是活饵和颗粒",
			Breeding:    "在雨季繁殖，水温24-28°C，准备宽敞空间",
			Oxygenation: "神仙鱼需要充足氧气，建议使用气泵",
		},
		"龙鱼": {
			Fish:     "龙鱼",
			TankSize: "300缸以上",
			Filter:   "大型底滤或 canister滤",
			WaterParams: models.WaterParams{
				PH:      "6.0-7.5",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<25 mg/L",
			},
			Feeding:     "每2-3天喂食1次，主要是活饵",
			Breeding:    "繁殖困难，水温26-30°C，需要专业设备",
			Oxygenation: "龙鱼需要高氧环境，使用强力气泵",
		},
		"鹦鹉鱼": {
			Fish:     "鹦鹉鱼",
			TankSize: "80缸以上",
			Filter:   "侧滤或上滤",
			WaterParams: models.WaterParams{
				PH:      "7.0-8.0",
				Ammonia: "<0.1 mg/L",
				Nitrite: "<0.1 mg/L",
				Nitrate: "<20 mg/L",
			},
			Feeding:     "每天喂食1次，主要是蔬菜和颗粒",
			Breeding:    "水温26-28°C，准备繁殖箱",
			Oxygenation: "保持水质良好，自然氧气交换",
		},
	}

	return careService.Seed(careGuides)
}
