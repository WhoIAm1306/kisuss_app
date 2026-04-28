package models

import "gorm.io/datatypes"

type ContractRecord struct {
	ID      string            `gorm:"primaryKey;column:id"`
	Payload datatypes.JSONMap `gorm:"type:jsonb;not null;column:payload"`
}

func (ContractRecord) TableName() string { return "contracts" }

type DocumentRecord struct {
	ID      string            `gorm:"primaryKey;column:id"`
	Payload datatypes.JSONMap `gorm:"type:jsonb;not null;column:payload"`
}

func (DocumentRecord) TableName() string { return "documents" }

type DocumentTypeRecord struct {
	ID      string            `gorm:"primaryKey;column:id"`
	Payload datatypes.JSONMap `gorm:"type:jsonb;not null;column:payload"`
}

func (DocumentTypeRecord) TableName() string { return "document_types" }

type ApprovalRouteRecord struct {
	ID      string            `gorm:"primaryKey;column:id"`
	Payload datatypes.JSONMap `gorm:"type:jsonb;not null;column:payload"`
}

func (ApprovalRouteRecord) TableName() string { return "approval_routes" }

type TransferJournalRecord struct {
	ID      string            `gorm:"primaryKey;column:id"`
	Payload datatypes.JSONMap `gorm:"type:jsonb;not null;column:payload"`
}

func (TransferJournalRecord) TableName() string { return "transfer_journal" }
