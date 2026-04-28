package db

import (
	"encoding/json"

	"docsflow-backend/internal/config"
	"docsflow-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func NewPostgres(cfg *config.Config) (*gorm.DB, error) {
	database, err := gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	sqlDB, err := database.DB()
	if err != nil {
		return nil, err
	}
	if err := sqlDB.Ping(); err != nil {
		_ = sqlDB.Close()
		return nil, err
	}

	if err := database.AutoMigrate(
		&models.ContractRecord{},
		&models.DocumentRecord{},
		&models.DocumentTypeRecord{},
		&models.ApprovalRouteRecord{},
		&models.TransferJournalRecord{},
	); err != nil {
		return nil, err
	}

	if err := seedData(database); err != nil {
		return nil, err
	}

	return database, nil
}

func seedData(db *gorm.DB) error {
	records := []struct {
		table string
		id    string
		raw   string
	}{
		{"document_types", "dt1", `{"id":"dt1","code":"ЧТЗ","name":"Частное техническое задание","gostNumber":"ГОСТ 34.602-2020","description":"Частное техническое задание","requiredFields":["uniqueDesignation","name","executor"]}`},
		{"document_types", "dt2", `{"id":"dt2","code":"ПЗ","name":"Пояснительная записка","gostNumber":"ГОСТ Р 21.101-2020","description":"Пояснительная записка","requiredFields":["uniqueDesignation","name","executor"]}`},
		{"document_types", "dt3", `{"id":"dt3","code":"ОЭ","name":"Отчет об опытной эксплуатации","gostNumber":"ГОСТ Р 59795-2021","description":"Отчет по опытной эксплуатации","requiredFields":["uniqueDesignation","name","executor"]}`},
		{"document_types", "dt4", `{"id":"dt4","code":"ПНР","name":"Акт/программа ПНР","gostNumber":"ГОСТ 34.603-92","description":"Пуско-наладочные работы","requiredFields":["uniqueDesignation","name","executor"]}`},
		{"contracts", "c1", `{"id":"c1","code":"ГК-2025-4834","name":"Рефакторинг функций КИС УСС","customer":"ДГОЧС г. Москвы","contractor":"ООО \"Танто-С\"","startDate":"2025-11-01","endDate":"2026-06-30","status":"active","manager":"Морозова Ольга Игоревна","totalDocuments":8,"readyDocuments":3,"overdueDocuments":1,"stages":[{"id":"s1","contractId":"c1","number":"1","name":"Этап 1","startDate":"2025-11-01","endDate":"2025-12-31","status":"active","substages":[{"id":"ss1","stageId":"s1","number":"1.1","name":"Подэтап 1.1","startDate":"2025-11-01","endDate":"2025-11-30","status":"completed","documentCount":2},{"id":"ss2","stageId":"s1","number":"1.2","name":"Подэтап 1.2","startDate":"2025-12-01","endDate":"2025-12-31","status":"active","documentCount":2}]},{"id":"s2","contractId":"c1","number":"2","name":"Этап 2","startDate":"2026-01-01","endDate":"2026-03-31","status":"draft","substages":[{"id":"ss3","stageId":"s2","number":"2.1","name":"Подэтап 2.1","startDate":"2026-01-01","endDate":"2026-02-15","status":"draft","documentCount":2},{"id":"ss4","stageId":"s2","number":"2.2","name":"Подэтап 2.2","startDate":"2026-02-16","endDate":"2026-03-31","status":"draft","documentCount":2}]}]}`},
		{"documents", "d1", `{"id":"d1","number":1,"uniqueDesignation":"1157746211127.62.01.014-25-4834.ЧТЗ","name":"Частное техническое задание на выполнение работ по рефакторингу","contractId":"c1","stageId":"s1","substageId":"ss1","documentTypeId":"dt1","documentTypeCode":"ЧТЗ","executor":"Иванов Алексей Петрович","responsiblePerson":"Иванов Алексей Петрович","responsibleRole":"Исполнитель","status":"released","version":"1.0","infoDate1":"2025-11-14","rpDeliveryDate1":"2025-11-17","packageLetterTransferDate":"2025-11-24","needsRevision":false,"notes":"","createdAt":"2025-11-10","updatedAt":"2025-11-24","sheets":34,"format":"А4","gostCode":"ГОСТ 34.602-2020","checker":"Сидоров Дмитрий Николаевич","approvedBy":"Морозова Ольга Игоревна","classification":"Для служебного пользования","revisionComment":"","routeId":"r1","versions":[{"version":"1.0","date":"2025-11-24","author":"Иванов А.П.","comment":"Финальная версия","status":"released"}]}`},
		{"documents", "d2", `{"id":"d2","number":2,"uniqueDesignation":"1157746211127.62.01.014-25-4834.ПЗ","name":"Пояснительная записка","contractId":"c1","stageId":"s1","substageId":"ss2","documentTypeId":"dt2","documentTypeCode":"ПЗ","executor":"Петрова Марина Сергеевна","responsiblePerson":"Петрова Марина Сергеевна","responsibleRole":"Аналитик","status":"revision","version":"0.9","infoDate1":"2025-11-19","rpDeliveryDate1":"2025-11-24","packageLetterTransferDate":null,"needsRevision":true,"notes":"Требуется обновить иллюстрации","createdAt":"2025-11-15","updatedAt":"2025-11-25","sheets":52,"format":"А4","gostCode":"ГОСТ Р 21.101-2020","checker":"Козлова Елена Владимировна","approvedBy":"","classification":"Открытый","revisionComment":"Исправить раздел 3.2","routeId":"r1","versions":[{"version":"0.9","date":"2025-11-24","author":"Петрова М.С.","comment":"Передано на проверку","status":"revision"}]}`},
		{"documents", "d3", `{"id":"d3","number":3,"uniqueDesignation":"1157746211127.62.01.014-25-4834.ОЭ","name":"Отчет об опытной эксплуатации","contractId":"c1","stageId":"s2","substageId":"ss3","documentTypeId":"dt3","documentTypeCode":"ОЭ","executor":"Иванов Алексей Петрович","responsiblePerson":"Иванов Алексей Петрович","responsibleRole":"Исполнитель","status":"in_review","version":"1.0","infoDate1":"2026-02-10","rpDeliveryDate1":"2026-02-18","packageLetterTransferDate":"2026-02-20","needsRevision":false,"notes":"","createdAt":"2026-02-01","updatedAt":"2026-02-20","sheets":21,"format":"А4","gostCode":"ГОСТ Р 59795-2021","checker":"Сидоров Дмитрий Николаевич","approvedBy":"","classification":"Открытый","revisionComment":"","routeId":"r2","versions":[{"version":"1.0","date":"2026-02-18","author":"Иванов А.П.","comment":"На согласовании","status":"in_review"}]}`},
		{"approval_routes", "r1", `{"id":"r1","name":"Маршрут Этап 1","documentIds":["d1","d2"],"documentId":"d1","documentName":"Комплект Этап 1","type":"sequential","status":"in_progress","createdAt":"2025-11-15","startedAt":"2025-11-15","steps":[{"id":"rs1","order":1,"approver":"Козлова Елена Владимировна","role":"Нормоконтроль","deadline":"2025-11-20","status":"approved","comment":"OK","completedAt":"2025-11-19","attachments":[]},{"id":"rs2","order":2,"approver":"Сидоров Дмитрий Николаевич","role":"ГИП","deadline":"2025-11-25","status":"in_progress","comment":"","attachments":[]}],"documentItems":[{"documentId":"d1","status":"approved","comment":"Согласован","updatedAt":"2025-11-24"},{"documentId":"d2","status":"in_progress","comment":"На проверке","updatedAt":"2025-11-25"}]}`},
		{"approval_routes", "r2", `{"id":"r2","name":"Маршрут ОЭ","documentIds":["d3"],"documentId":"d3","documentName":"Отчет ОЭ","type":"sequential","status":"pending","createdAt":"2026-02-18","steps":[{"id":"rs3","order":1,"approver":"Сидоров Дмитрий Николаевич","role":"ГИП","deadline":"2026-02-25","status":"pending","comment":"","attachments":[]}],"documentItems":[{"documentId":"d3","status":"pending","comment":"","updatedAt":"2026-02-18"}]}`},
		{"transfer_journal", "tr1", `{"id":"tr1","documentId":"d1","documentName":"Частное техническое задание","documentDesignation":"1157746211127.62.01.014-25-4834.ЧТЗ","documentVersion":"1.0","type":"transfer","method":"courier","sender":"ООО \"Танто-С\"","recipient":"ДГОЧС г. Москвы","date":"2025-11-24","letterNumber":"ИСХ-2025-4834","copies":3,"notes":"Передача комплекта документов","status":"received","attachments":[]}`},
		{"transfer_journal", "tr2", `{"id":"tr2","documentId":"d2","documentName":"Пояснительная записка","documentDesignation":"1157746211127.62.01.014-25-4834.ПЗ","documentVersion":"0.9","type":"return","method":"electronic","sender":"Сидоров Дмитрий Николаевич","recipient":"Петрова Марина Сергеевна","date":"2025-11-25","letterNumber":"ВН-2025-118","copies":1,"notes":"Возврат на доработку","status":"returned","attachments":[]}`},
	}

	for _, rec := range records {
		payload := map[string]any{}
		if err := json.Unmarshal([]byte(rec.raw), &payload); err != nil {
			return err
		}

		switch rec.table {
		case "contracts":
			if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&models.ContractRecord{ID: rec.id, Payload: payload}).Error; err != nil {
				return err
			}
		case "documents":
			if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&models.DocumentRecord{ID: rec.id, Payload: payload}).Error; err != nil {
				return err
			}
		case "document_types":
			if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&models.DocumentTypeRecord{ID: rec.id, Payload: payload}).Error; err != nil {
				return err
			}
		case "approval_routes":
			if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&models.ApprovalRouteRecord{ID: rec.id, Payload: payload}).Error; err != nil {
				return err
			}
		case "transfer_journal":
			if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&models.TransferJournalRecord{ID: rec.id, Payload: payload}).Error; err != nil {
				return err
			}
		}
	}

	return nil
}
