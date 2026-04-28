package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"docsflow-backend/internal/models"

	"gorm.io/gorm"
)

type Server struct {
	db *gorm.DB
}

type user struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Role         string `json:"role"`
	Department   string `json:"department"`
	Email        string `json:"email"`
	Phone        string `json:"phone,omitempty"`
	Organization string `json:"organization"`
}

type healthResponse struct {
	Service   string `json:"service"`
	Status    string `json:"status"`
	Timestamp string `json:"timestamp"`
}

type loginRequest struct {
	Role string `json:"role"`
}

type loginResponse struct {
	User user `json:"user"`
}

var usersByRole = map[string]user{
	"executor":   {ID: "u1", Name: "Иванов Алексей Петрович", Role: "executor", Department: "Отдел проектирования", Email: "ivanov@tanto-s.ru", Phone: "+7 (495) 123-45-67 доб. 201", Organization: "Танто-С"},
	"approver":   {ID: "u3", Name: "Сидоров Дмитрий Николаевич", Role: "approver", Department: "ГИП", Email: "sidorov@tanto-s.ru", Phone: "+7 (495) 123-45-67 доб. 401", Organization: "Танто-С"},
	"controller": {ID: "u5", Name: "Новиков Сергей Александрович", Role: "controller", Department: "Технадзор", Email: "novikov@tanto-s.ru", Phone: "+7 (495) 123-45-67 доб. 510", Organization: "Танто-С"},
	"manager":    {ID: "u6", Name: "Морозова Ольга Игоревна", Role: "manager", Department: "Руководство", Email: "morozova@tanto-s.ru", Phone: "+7 (495) 123-45-67 доб. 101", Organization: "Танто-С"},
	"admin":      {ID: "u7", Name: "Волков Андрей Юрьевич", Role: "admin", Department: "ИТ", Email: "volkov@tanto-s.ru", Phone: "+7 (495) 123-45-67 доб. 620", Organization: "Танто-С"},
}

var allowedTables = map[string]bool{
	"contracts":        true,
	"documents":        true,
	"document_types":   true,
	"approval_routes":  true,
	"transfer_journal": true,
}

func NewServer(db *gorm.DB) *Server {
	return &Server{db: db}
}

func (s *Server) Routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v1/health", s.healthHandler)
	mux.HandleFunc("/api/v1/dev/login", s.loginHandler)
	mux.HandleFunc("/api/v1/contracts", s.listContracts)
	mux.HandleFunc("/api/v1/documents", s.listDocuments)
	mux.HandleFunc("/api/v1/document-types", s.listDocumentTypes)
	mux.HandleFunc("/api/v1/routes", s.listRoutes)
	mux.HandleFunc("/api/v1/transfer-journal", s.listTransferJournal)
	mux.HandleFunc("/api/v1/bootstrap", s.bootstrap)

	return withCORS(mux)
}

func (s *Server) healthHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	status := "ok"
	sqlDB, err := s.db.DB()
	if err != nil {
		status = "degraded"
	} else if err := sqlDB.Ping(); err != nil {
		status = "degraded"
	}

	writeJSON(w, http.StatusOK, healthResponse{
		Service:   "docsflow-backend",
		Status:    status,
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func (s *Server) loginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request", http.StatusBadRequest)
		return
	}

	account, ok := usersByRole[req.Role]
	if !ok {
		http.Error(w, "unknown role", http.StatusBadRequest)
		return
	}
	if account.Organization != "Танто-С" {
		http.Error(w, "access denied for organization", http.StatusForbidden)
		return
	}

	writeJSON(w, http.StatusOK, loginResponse{User: account})
}

func (s *Server) listContracts(w http.ResponseWriter, r *http.Request) {
	s.listByTable(w, r, "contracts")
}
func (s *Server) listDocuments(w http.ResponseWriter, r *http.Request) {
	s.listByTable(w, r, "documents")
}
func (s *Server) listDocumentTypes(w http.ResponseWriter, r *http.Request) {
	s.listByTable(w, r, "document_types")
}
func (s *Server) listRoutes(w http.ResponseWriter, r *http.Request) {
	s.listByTable(w, r, "approval_routes")
}
func (s *Server) listTransferJournal(w http.ResponseWriter, r *http.Request) {
	s.listByTable(w, r, "transfer_journal")
}

func (s *Server) bootstrap(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	contracts, err := s.fetchList("contracts")
	if err != nil {
		http.Error(w, "failed to fetch contracts", http.StatusInternalServerError)
		return
	}
	documents, err := s.fetchList("documents")
	if err != nil {
		http.Error(w, "failed to fetch documents", http.StatusInternalServerError)
		return
	}
	documentTypes, err := s.fetchList("document_types")
	if err != nil {
		http.Error(w, "failed to fetch document types", http.StatusInternalServerError)
		return
	}
	routes, err := s.fetchList("approval_routes")
	if err != nil {
		http.Error(w, "failed to fetch routes", http.StatusInternalServerError)
		return
	}
	transfers, err := s.fetchList("transfer_journal")
	if err != nil {
		http.Error(w, "failed to fetch transfer journal", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"contracts":       contracts,
		"documents":       documents,
		"documentTypes":   documentTypes,
		"approvalRoutes":  routes,
		"transferJournal": transfers,
	})
}

func (s *Server) listByTable(w http.ResponseWriter, r *http.Request, table string) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	result, err := s.fetchList(table)
	if err != nil {
		http.Error(w, "failed to fetch data", http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, result)
}

func (s *Server) fetchList(table string) ([]map[string]any, error) {
	if !allowedTables[table] {
		return nil, errors.New("table is not allowed")
	}

	switch table {
	case "contracts":
		var records []models.ContractRecord
		if err := s.db.Order("id").Find(&records).Error; err != nil {
			return nil, err
		}
		return extractPayloadsContracts(records), nil
	case "documents":
		var records []models.DocumentRecord
		if err := s.db.Order("id").Find(&records).Error; err != nil {
			return nil, err
		}
		return extractPayloadsDocuments(records), nil
	case "document_types":
		var records []models.DocumentTypeRecord
		if err := s.db.Order("id").Find(&records).Error; err != nil {
			return nil, err
		}
		return extractPayloadsDocumentTypes(records), nil
	case "approval_routes":
		var records []models.ApprovalRouteRecord
		if err := s.db.Order("id").Find(&records).Error; err != nil {
			return nil, err
		}
		return extractPayloadsRoutes(records), nil
	case "transfer_journal":
		var records []models.TransferJournalRecord
		if err := s.db.Order("id").Find(&records).Error; err != nil {
			return nil, err
		}
		return extractPayloadsTransfers(records), nil
	default:
		return nil, errors.New("unsupported table")
	}
}

func extractPayloadsContracts(records []models.ContractRecord) []map[string]any {
	result := make([]map[string]any, 0, len(records))
	for _, rec := range records {
		result = append(result, rec.Payload)
	}
	return result
}

func extractPayloadsDocuments(records []models.DocumentRecord) []map[string]any {
	result := make([]map[string]any, 0, len(records))
	for _, rec := range records {
		result = append(result, rec.Payload)
	}
	return result
}

func extractPayloadsDocumentTypes(records []models.DocumentTypeRecord) []map[string]any {
	result := make([]map[string]any, 0, len(records))
	for _, rec := range records {
		result = append(result, rec.Payload)
	}
	return result
}

func extractPayloadsRoutes(records []models.ApprovalRouteRecord) []map[string]any {
	result := make([]map[string]any, 0, len(records))
	for _, rec := range records {
		result = append(result, rec.Payload)
	}
	return result
}

func extractPayloadsTransfers(records []models.TransferJournalRecord) []map[string]any {
	result := make([]map[string]any, 0, len(records))
	for _, rec := range records {
		result = append(result, rec.Payload)
	}
	return result
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
