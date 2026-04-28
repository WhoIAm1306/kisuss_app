// ========== ТИПЫ ==========

export type Role = 'executor' | 'approver' | 'controller' | 'manager' | 'admin';

export type DocumentStatus =
  | 'draft'
  | 'in_review'
  | 'approved'
  | 'revision'
  | 'released'
  | 'cancelled'
  | 'blocked';

export type ContractStatus = 'active' | 'completed' | 'suspended' | 'draft';
export type RouteStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';
export type TransferType = 'transfer' | 'return';
export type TransferMethod = 'electronic' | 'courier' | 'email' | 'hand';

export interface User {
  id: string;
  name: string;
  role: Role;
  department: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
}

export interface Attachment {
  id: string;
  name: string;
  fileType: 'pdf' | 'dwg' | 'docx' | 'xlsx' | 'zip' | 'jpg' | 'png';
  size: string;
  uploadedAt: string;
  uploadedBy: string;
  version?: string;
  comment?: string;
}

export interface GostDocumentType {
  id: string;
  code: string;
  name: string;
  gostNumber: string;
  description: string;
  requiredFields: string[];
}

export interface Contract {
  id: string;
  code: string;
  name: string;
  customer: string;
  contractor: string;
  startDate: string;
  endDate: string;
  status: ContractStatus;
  manager: string;
  totalDocuments: number;
  readyDocuments: number;
  overdueDocuments: number;
  stages: Stage[];
}

export interface Stage {
  id: string;
  contractId: string;
  number: string;
  name: string;
  startDate: string;
  endDate: string;
  status: ContractStatus;
  substages: Substage[];
}

export interface Substage {
  id: string;
  stageId: string;
  number: string;
  name: string;
  startDate: string;
  endDate: string;
  status: ContractStatus;
  documentCount: number;
}

export interface ODDocument {
  id: string;
  number: number;
  uniqueDesignation: string;
  name: string;
  contractId: string;
  stageId: string;
  substageId: string;
  documentTypeId: string;
  documentTypeCode: string;
  executor: string;
  responsiblePerson?: string;
  responsibleRole?: string;
  status: DocumentStatus;
  version: string;
  infoDate1: string | null;
  rpDeliveryDate1: string | null;
  packageLetterTransferDate: string | null;
  needsRevision: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
  sheets: number;
  format: string;
  gostCode: string;
  checker: string;
  approvedBy: string;
  classification: string;
  revisionComment: string;
  routeId: string | null;
  versions: DocVersion[];
}

export interface DocVersion {
  version: string;
  date: string;
  author: string;
  comment: string;
  status: DocumentStatus;
}

export interface RouteStep {
  id: string;
  order: number;
  approver: string;
  role: string;
  department?: string;
  address?: string;
  phone?: string;
  email?: string;
  approverNotes?: string;
  deadline: string;
  status: 'pending' | 'approved' | 'rejected' | 'in_progress';
  comment: string;
  completedAt?: string;
  attachments: Attachment[];
}

export interface RouteDocumentItem {
  documentId: string;
  status: 'pending' | 'approved' | 'rejected' | 'in_progress';
  comment: string;
  updatedAt?: string;
}

export interface ApprovalRoute {
  id: string;
  name: string;
  documentIds: string[];
  documentId: string;
  documentName: string;
  type: 'sequential' | 'parallel';
  status: RouteStatus;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  steps: RouteStep[];
  documentItems: RouteDocumentItem[];
}

export interface TransferRecord {
  id: string;
  documentId: string;
  documentName: string;
  documentDesignation: string;
  documentVersion: string;
  type: TransferType;
  method: TransferMethod;
  sender: string;
  recipient: string;
  date: string;
  letterNumber: string;
  copies: number;
  notes: string;
  status: 'sent' | 'received' | 'returned' | 'pending';
  attachments: Attachment[];
}

export interface Notification {
  id: string;
  type: 'task' | 'alert' | 'info' | 'overdue';
  title: string;
  message: string;
  documentId?: string;
  createdAt: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

// ========== ДАННЫЕ ==========

export const USERS: User[] = [
  {
    id: 'u1', name: 'Иванов Алексей Петрович', role: 'executor',
    department: 'Отдел проектирования', email: 'ivanov@org.ru',
    phone: '+7 (495) 123-45-67 доб. 201',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 312',
  },
  {
    id: 'u2', name: 'Петрова Марина Сергеевна', role: 'executor',
    department: 'Отдел изысканий', email: 'petrova@org.ru',
    phone: '+7 (495) 123-45-67 доб. 203',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 215',
  },
  {
    id: 'u3', name: 'Сидоров Дмитрий Николаевич', role: 'approver',
    department: 'ГИП', email: 'sidorov@org.ru',
    phone: '+7 (495) 123-45-67 доб. 401',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 401',
  },
  {
    id: 'u4', name: 'Козлова Елена Владимировна', role: 'approver',
    department: 'Нормоконтроль', email: 'kozlova@org.ru',
    phone: '+7 (495) 123-45-67 доб. 315',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 315',
  },
  {
    id: 'u5', name: 'Новиков Сергей Александрович', role: 'controller',
    department: 'Технадзор', email: 'novikov@org.ru',
    phone: '+7 (495) 123-45-67 доб. 510',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 510',
  },
  {
    id: 'u6', name: 'Морозова Ольга Игоревна', role: 'manager',
    department: 'Руководство', email: 'morozova@org.ru',
    phone: '+7 (495) 123-45-67 доб. 101',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 101',
  },
  {
    id: 'u7', name: 'Волков Андрей Юрьевич', role: 'admin',
    department: 'ИТ', email: 'volkov@org.ru',
    phone: '+7 (495) 123-45-67 доб. 620',
    address: '115432, г. Москва, ул. Ленина, д. 45, каб. 620',
  },
];

export const GOST_DOCUMENT_TYPES: GostDocumentType[] = [
  { id: 'dt1', code: 'ТО', name: 'Технический отчёт об инженерных изысканиях', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Технический отчёт по результатам инженерных изысканий', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets'] },
  { id: 'dt2', code: 'ПЗ', name: 'Пояснительная записка', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Текстовый документ — пояснительная записка', requiredFields: ['uniqueDesignation', 'name', 'executor'] },
  { id: 'dt3', code: 'ГП', name: 'Генеральный план', gostNumber: 'ГОСТ Р 21.508-2021', description: 'Чертёж генерального плана объекта', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets', 'format'] },
  { id: 'dt4', code: 'АР', name: 'Архитектурные решения', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Комплект чертежей архитектурных решений', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets', 'format'] },
  { id: 'dt5', code: 'КР', name: 'Конструктивные решения', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Комплект чертежей конструктивных решений', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets', 'format'] },
  { id: 'dt6', code: 'ОВ', name: 'Отопление и вентиляция', gostNumber: 'ГОСТ Р 21.601-2022', description: 'Рабочая документация по ОВ', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets'] },
  { id: 'dt7', code: 'ВК', name: 'Водоснабжение и канализация', gostNumber: 'ГОСТ Р 21.704-2021', description: 'Рабочая документация по ВК', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets'] },
  { id: 'dt8', code: 'ЭО', name: 'Электрооборудование', gostNumber: 'ГОСТ Р 21.608-2022', description: 'Документация по электрооборудованию', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets'] },
  { id: 'dt9', code: 'АТП', name: 'Автоматизация технологических процессов', gostNumber: 'ГОСТ Р 21.408-2013', description: 'Документация по автоматизации', requiredFields: ['uniqueDesignation', 'name', 'executor', 'sheets'] },
  { id: 'dt10', code: 'ПОС', name: 'Проект организации строительства', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Проект организации строительства', requiredFields: ['uniqueDesignation', 'name', 'executor'] },
  { id: 'dt11', code: 'ОМ', name: 'Ситуационный план', gostNumber: 'ГОСТ Р 21.508-2021', description: 'Ситуационный план размещения объекта', requiredFields: ['uniqueDesignation', 'name', 'executor', 'format'] },
  { id: 'dt12', code: 'ТС', name: 'Технические условия', gostNumber: 'ГОСТ Р 21.101-2020', description: 'Технические условия присоединения к сетям', requiredFields: ['uniqueDesignation', 'name', 'executor'] },
];

export const CONTRACTS: Contract[] = [
  {
    id: 'c1',
    code: 'ГК-2024-0152',
    name: 'Строительство административного здания по ул. Ленина, 45',
    customer: 'Министерство строительства МО',
    contractor: 'ООО \"ПроектСтрой\"',
    startDate: '2024-01-15',
    endDate: '2025-12-31',
    status: 'active',
    manager: 'Морозова Ольга Игоревна',
    totalDocuments: 48,
    readyDocuments: 31,
    overdueDocuments: 5,
    stages: [
      {
        id: 's1', contractId: 'c1', number: '1', name: 'Инженерные изыскания', startDate: '2024-01-15', endDate: '2024-04-30', status: 'completed',
        substages: [
          { id: 'ss1', stageId: 's1', number: '1.1', name: 'Инженерно-геодезические изыскания', startDate: '2024-01-15', endDate: '2024-02-28', status: 'completed', documentCount: 4 },
          { id: 'ss2', stageId: 's1', number: '1.2', name: 'Инженерно-геологические изыскания', startDate: '2024-02-01', endDate: '2024-03-31', status: 'completed', documentCount: 5 },
          { id: 'ss3', stageId: 's1', number: '1.3', name: 'Инженерно-экологические изыскания', startDate: '2024-03-01', endDate: '2024-04-30', status: 'completed', documentCount: 3 },
        ],
      },
      {
        id: 's2', contractId: 'c1', number: '2', name: 'Проектная документация', startDate: '2024-05-01', endDate: '2024-10-31', status: 'active',
        substages: [
          { id: 'ss4', stageId: 's2', number: '2.1', name: 'Архитектурно-планировочные решения', startDate: '2024-05-01', endDate: '2024-07-15', status: 'active', documentCount: 8 },
          { id: 'ss5', stageId: 's2', number: '2.2', name: 'Конструктивные и объёмно-планировочные решения', startDate: '2024-06-01', endDate: '2024-08-31', status: 'active', documentCount: 7 },
          { id: 'ss6', stageId: 's2', number: '2.3', name: 'Инженерное оборудование, сети', startDate: '2024-07-01', endDate: '2024-10-31', status: 'draft', documentCount: 6 },
          { id: 'ss7', stageId: 's2', number: '2.4', name: 'Проект организации строительства', startDate: '2024-09-01', endDate: '2024-10-31', status: 'draft', documentCount: 3 },
        ],
      },
      {
        id: 's3', contractId: 'c1', number: '3', name: 'Рабочая документация', startDate: '2024-11-01', endDate: '2025-08-31', status: 'draft',
        substages: [
          { id: 'ss8', stageId: 's3', number: '3.1', name: 'Архитектурные решения (АР)', startDate: '2024-11-01', endDate: '2025-02-28', status: 'draft', documentCount: 5 },
          { id: 'ss9', stageId: 's3', number: '3.2', name: 'Конструктивные решения (КР)', startDate: '2024-12-01', endDate: '2025-04-30', status: 'draft', documentCount: 6 },
          { id: 'ss10', stageId: 's3', number: '3.3', name: 'Инженерные системы (ОВ, ВК, ЭО)', startDate: '2025-01-01', endDate: '2025-08-31', status: 'draft', documentCount: 8 },
        ],
      },
    ],
  },
  {
    id: 'c2',
    code: 'ГК-2024-0237',
    name: 'Реконструкция производственного корпуса №3',
    customer: 'АО \"Промышленный Холдинг\"',
    contractor: 'ООО \"ПроектСтрой\"',
    startDate: '2024-03-01',
    endDate: '2025-06-30',
    status: 'active',
    manager: 'Морозова Ольга Игоревна',
    totalDocuments: 36,
    readyDocuments: 18,
    overdueDocuments: 3,
    stages: [
      {
        id: 's4', contractId: 'c2', number: '1', name: 'Обследование существующих конструкций', startDate: '2024-03-01', endDate: '2024-05-31', status: 'completed',
        substages: [
          { id: 'ss11', stageId: 's4', number: '1.1', name: 'Визуальное обследование', startDate: '2024-03-01', endDate: '2024-04-15', status: 'completed', documentCount: 3 },
          { id: 'ss12', stageId: 's4', number: '1.2', name: 'Инструментальное обследование', startDate: '2024-04-01', endDate: '2024-05-31', status: 'completed', documentCount: 4 },
        ],
      },
      {
        id: 's5', contractId: 'c2', number: '2', name: 'Проектная документация', startDate: '2024-06-01', endDate: '2024-12-31', status: 'active',
        substages: [
          { id: 'ss13', stageId: 's5', number: '2.1', name: 'Усиление несущих конструкций', startDate: '2024-06-01', endDate: '2024-09-30', status: 'active', documentCount: 5 },
          { id: 'ss14', stageId: 's5', number: '2.2', name: 'Перепланировка помещений', startDate: '2024-08-01', endDate: '2024-12-31', status: 'active', documentCount: 4 },
        ],
      },
    ],
  },
  {
    id: 'c3',
    code: 'ГК-2023-0089',
    name: 'Проектирование жилого комплекса \"Северный\"',
    customer: 'ООО \"ЖилСтройГрупп\"',
    contractor: 'ООО \"ПроектСтрой\"',
    startDate: '2023-09-01',
    endDate: '2024-08-31',
    status: 'completed',
    manager: 'Морозова Ольга Игоревна',
    totalDocuments: 62,
    readyDocuments: 62,
    overdueDocuments: 0,
    stages: [],
  },
  {
    id: 'c4',
    code: 'ГК-2025-0018',
    name: 'Разработка проекта благоустройства территории',
    customer: 'Администрация городского округа',
    contractor: 'ООО \"ПроектСтрой\"',
    startDate: '2025-02-01',
    endDate: '2025-09-30',
    status: 'draft',
    manager: 'Морозова Ольга Игоревна',
    totalDocuments: 12,
    readyDocuments: 0,
    overdueDocuments: 0,
    stages: [],
  },
];

export const DOCUMENTS: ODDocument[] = [
  {
    id: 'd1', number: 1, uniqueDesignation: 'ГК-2024-0152-ТО-001', name: 'Технический отчёт об инженерно-геодезических изысканиях',
    contractId: 'c1', stageId: 's1', substageId: 'ss1', documentTypeId: 'dt1', documentTypeCode: 'ТО',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'released', version: '2.0',
    infoDate1: '2024-02-10', rpDeliveryDate1: '2024-02-25', packageLetterTransferDate: '2024-03-01',
    needsRevision: false, notes: '', createdAt: '2024-01-20', updatedAt: '2024-03-01',
    sheets: 45, format: 'А4', gostCode: 'ГОСТ Р 21.101-2020', checker: 'Сидоров Дмитрий Николаевич',
    approvedBy: 'Морозова Ольга Игоревна', classification: 'Для служебного пользования', revisionComment: '',
    routeId: 'r1',
    versions: [
      { version: '1.0', date: '2024-02-15', author: 'Иванов А.П.', comment: 'Первая версия', status: 'revision' },
      { version: '2.0', date: '2024-02-28', author: 'Иванов А.П.', comment: 'Устранены замечания ГИП', status: 'released' },
    ],
  },
  {
    id: 'd2', number: 2, uniqueDesignation: 'ГК-2024-0152-ТО-002', name: 'Технический отчёт об инженерно-геологических изысканиях',
    contractId: 'c1', stageId: 's1', substageId: 'ss2', documentTypeId: 'dt1', documentTypeCode: 'ТО',
    executor: 'Петрова Марина Сергеевна', responsiblePerson: 'Петрова Марина Сергеевна', responsibleRole: 'Аналитик',
    status: 'released', version: '1.0',
    infoDate1: '2024-03-05', rpDeliveryDate1: '2024-03-20', packageLetterTransferDate: '2024-03-25',
    needsRevision: false, notes: 'Прошёл государственную экспертизу', createdAt: '2024-02-05', updatedAt: '2024-03-25',
    sheets: 68, format: 'А4', gostCode: 'ГОСТ Р 21.101-2020', checker: 'Сидоров Дмитрий Николаевич',
    approvedBy: 'Морозова Ольга Игоревна', classification: 'Открытый', revisionComment: '',
    routeId: 'r1',
    versions: [
      { version: '1.0', date: '2024-03-18', author: 'Петрова М.С.', comment: 'Исходная версия', status: 'released' },
    ],
  },
  {
    id: 'd3', number: 3, uniqueDesignation: 'ГК-2024-0152-ПЗ-001', name: 'Пояснительная записка. Архитектурно-планировочные решения',
    contractId: 'c1', stageId: 's2', substageId: 'ss4', documentTypeId: 'dt2', documentTypeCode: 'ПЗ',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'in_review', version: '1.0',
    infoDate1: '2024-06-01', rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: false, notes: '', createdAt: '2024-05-15', updatedAt: '2024-06-10',
    sheets: 32, format: 'А4', gostCode: 'ГОСТ Р 21.101-2020', checker: 'Козлова Елена Владимировна',
    approvedBy: '', classification: 'Открытый', revisionComment: '',
    routeId: 'r3',
    versions: [
      { version: '1.0', date: '2024-06-05', author: 'Иванов А.П.', comment: 'Первая редакция', status: 'in_review' },
    ],
  },
  {
    id: 'd4', number: 4, uniqueDesignation: 'ГК-2024-0152-АР-001', name: 'Архитектурные решения. Общие данные',
    contractId: 'c1', stageId: 's2', substageId: 'ss4', documentTypeId: 'dt4', documentTypeCode: 'АР',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'revision', version: '1.0',
    infoDate1: '2024-06-15', rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: true, notes: 'Требует пересогласования', createdAt: '2024-05-20', updatedAt: '2024-06-20',
    sheets: 12, format: 'А1', gostCode: 'ГОСТ Р 21.101-2020', checker: 'Сидоров Дмитрий Николаевич',
    approvedBy: '', classification: 'Открытый', revisionComment: 'Необходимо скорректировать фасады в соответствии с замечаниями заказчика от 18.06.2024',
    routeId: 'r3',
    versions: [
      { version: '1.0', date: '2024-06-12', author: 'Иванов А.П.', comment: 'Первоначальный вариант', status: 'revision' },
    ],
  },
  {
    id: 'd5', number: 5, uniqueDesignation: 'ГК-2024-0152-КР-001', name: 'Конструктивные решения. Фундаменты',
    contractId: 'c1', stageId: 's2', substageId: 'ss5', documentTypeId: 'dt5', documentTypeCode: 'КР',
    executor: 'Петрова Марина Сергеевна', responsiblePerson: 'Петрова Марина Сергеевна', responsibleRole: 'Аналитик',
    status: 'draft', version: '0.1',
    infoDate1: null, rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: false, notes: '', createdAt: '2024-06-01', updatedAt: '2024-06-18',
    sheets: 0, format: 'А1', gostCode: 'ГОСТ Р 21.101-2020', checker: '',
    approvedBy: '', classification: 'Открытый', revisionComment: '',
    routeId: null,
    versions: [],
  },
  {
    id: 'd6', number: 6, uniqueDesignation: 'ГК-2024-0152-ОВ-001', name: 'Отопление и вентиляция. Общие данные',
    contractId: 'c1', stageId: 's2', substageId: 'ss6', documentTypeId: 'dt6', documentTypeCode: 'ОВ',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'draft', version: '0.1',
    infoDate1: null, rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: false, notes: 'Ожидает исходных данных от ГП', createdAt: '2024-06-10', updatedAt: '2024-06-10',
    sheets: 0, format: 'А3', gostCode: 'ГОСТ Р 21.601-2022', checker: '',
    approvedBy: '', classification: 'Открытый', revisionComment: '',
    routeId: null,
    versions: [],
  },
  {
    id: 'd7', number: 7, uniqueDesignation: 'ГК-2024-0152-ГП-001', name: 'Генеральный план. Схема планировочной организации земельного участка',
    contractId: 'c1', stageId: 's2', substageId: 'ss4', documentTypeId: 'dt3', documentTypeCode: 'ГП',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'approved', version: '1.0',
    infoDate1: '2024-06-20', rpDeliveryDate1: '2024-07-05', packageLetterTransferDate: null,
    needsRevision: false, notes: '', createdAt: '2024-05-25', updatedAt: '2024-07-01',
    sheets: 4, format: 'А1', gostCode: 'ГОСТ Р 21.508-2021', checker: 'Козлова Елена Владимировна',
    approvedBy: 'Сидоров Дмитрий Николаевич', classification: 'Открытый', revisionComment: '',
    routeId: 'r5',
    versions: [
      { version: '1.0', date: '2024-06-28', author: 'Иванов А.П.', comment: 'Согласован', status: 'approved' },
    ],
  },
  {
    id: 'd8', number: 8, uniqueDesignation: 'ГК-2024-0237-ТО-001', name: 'Технический отчёт о техническом обследовании несущих конструкций',
    contractId: 'c2', stageId: 's4', substageId: 'ss11', documentTypeId: 'dt1', documentTypeCode: 'ТО',
    executor: 'Петрова Марина Сергеевна', responsiblePerson: 'Петрова Марина Сергеевна', responsibleRole: 'Аналитик',
    status: 'released', version: '1.0',
    infoDate1: '2024-04-10', rpDeliveryDate1: '2024-04-25', packageLetterTransferDate: '2024-05-01',
    needsRevision: false, notes: '', createdAt: '2024-03-15', updatedAt: '2024-05-01',
    sheets: 52, format: 'А4', gostCode: 'ГОСТ Р 21.101-2020', checker: 'Сидоров Дмитрий Николаевич',
    approvedBy: 'Морозова Ольга Игоревна', classification: 'Открытый', revisionComment: '',
    routeId: 'r6',
    versions: [
      { version: '1.0', date: '2024-04-22', author: 'Петрова М.С.', comment: 'Выпущен', status: 'released' },
    ],
  },
  {
    id: 'd9', number: 9, uniqueDesignation: 'ГК-2024-0152-КР-002', name: 'Конструктивные решения. Перекрытия и покрытия',
    contractId: 'c1', stageId: 's2', substageId: 'ss5', documentTypeId: 'dt5', documentTypeCode: 'КР',
    executor: 'Петрова Марина Сергеевна', responsiblePerson: 'Петрова Марина Сергеевна', responsibleRole: 'Аналитик',
    status: 'blocked', version: '0.1',
    infoDate1: null, rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: false, notes: 'Заблокировано до получения ТО-001 по геологии', createdAt: '2024-06-05', updatedAt: '2024-06-05',
    sheets: 0, format: 'А1', gostCode: 'ГОСТ Р 21.101-2020', checker: '',
    approvedBy: '', classification: 'Открытый', revisionComment: '',
    routeId: null,
    versions: [],
  },
  {
    id: 'd10', number: 10, uniqueDesignation: 'ГК-2024-0152-ПОС-001', name: 'Проект организации строительства',
    contractId: 'c1', stageId: 's2', substageId: 'ss7', documentTypeId: 'dt10', documentTypeCode: 'ПОС',
    executor: 'Иванов Алексей Петрович', responsiblePerson: 'Иванов Алексей Петрович', responsibleRole: 'Технический писатель',
    status: 'draft', version: '0.1',
    infoDate1: null, rpDeliveryDate1: null, packageLetterTransferDate: null,
    needsRevision: false, notes: '', createdAt: '2024-06-15', updatedAt: '2024-06-15',
    sheets: 0, format: 'А4', gostCode: 'ГОСТ Р 21.101-2020', checker: '',
    approvedBy: '', classification: 'Открытый', revisionComment: '',
    routeId: null,
    versions: [],
  },
];

export const APPROVAL_ROUTES: ApprovalRoute[] = [
  {
    id: 'r1',
    name: 'Комплект ИГИ — Этап 1 (Изыскания)',
    documentIds: ['d1', 'd2'],
    documentId: 'd1',
    documentName: 'Комплект ИГИ — Этап 1 (Изыскания)',
    type: 'sequential',
    status: 'completed',
    createdAt: '2024-02-15',
    startedAt: '2024-02-15',
    completedAt: '2024-03-01',
    documentItems: [
      { documentId: 'd1', status: 'approved', comment: 'Замечания устранены, документ согласован', updatedAt: '2024-03-01' },
      { documentId: 'd2', status: 'approved', comment: 'Соответствует требованиям ГОСТ', updatedAt: '2024-03-01' },
    ],
    steps: [
      {
        id: 'rs1', order: 1, approver: 'Козлова Елена Владимировна', role: 'Нормоконтроль',
        department: 'Отдел нормоконтроля',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 315',
        phone: '+7 (495) 123-45-67 доб. 315',
        email: 'kozlova@org.ru',
        approverNotes: 'Первичный нормоконтроль оформления документации',
        deadline: '2024-02-20', status: 'approved', comment: 'Замечаний нет', completedAt: '2024-02-18',
        attachments: [
          { id: 'a1', name: 'ТО-001_v1.0.pdf', fileType: 'pdf', size: '4.2 МБ', uploadedAt: '2024-02-15', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Направлен на нормоконтроль' },
          { id: 'a2', name: 'ТО-002_v1.0.pdf', fileType: 'pdf', size: '6.1 МБ', uploadedAt: '2024-02-15', uploadedBy: 'Петрова М.С.', version: '1.0', comment: 'Направлен на нормоконтроль' },
        ],
      },
      {
        id: 'rs2', order: 2, approver: 'Сидоров Дмитрий Николаевич', role: 'ГИП',
        department: 'ГИП',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 401',
        phone: '+7 (495) 123-45-67 доб. 401',
        email: 'sidorov@org.ru',
        approverNotes: 'Согласование технического содержания изыскательских отчётов',
        deadline: '2024-02-25', status: 'rejected', comment: 'Требует уточнения раздел 3.2 — координаты реперов', completedAt: '2024-02-22',
        attachments: [],
      },
      {
        id: 'rs3', order: 3, approver: 'Козлова Елена Владимировна', role: 'Нормоконтроль (повторно)',
        department: 'Отдел нормоконтроля',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 315',
        phone: '+7 (495) 123-45-67 доб. 315',
        email: 'kozlova@org.ru',
        approverNotes: 'Повторный нормоконтроль после устранения замечаний',
        deadline: '2024-03-01', status: 'approved', comment: 'Замечания устранены', completedAt: '2024-02-28',
        attachments: [
          { id: 'a3', name: 'ТО-001_v2.0.pdf', fileType: 'pdf', size: '4.5 МБ', uploadedAt: '2024-02-26', uploadedBy: 'Иванов А.П.', version: '2.0', comment: 'Исправленная версия, раздел 3.2 скорректирован' },
        ],
      },
      {
        id: 'rs4', order: 4, approver: 'Морозова Ольга Игоревна', role: 'Руководитель',
        department: 'Руководство',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 101',
        phone: '+7 (495) 123-45-67 доб. 101',
        email: 'morozova@org.ru',
        approverNotes: 'Финальное утверждение документации',
        deadline: '2024-03-05', status: 'approved', comment: 'Утверждено', completedAt: '2024-03-01',
        attachments: [],
      },
    ],
  },
  {
    id: 'r3',
    name: 'Комплект ПД — Подэтап 2.1 (Архитектурные решения)',
    documentIds: ['d3', 'd4', 'd7'],
    documentId: 'd3',
    documentName: 'Комплект ПД — Подэтап 2.1 (Архитектурные решения)',
    type: 'sequential',
    status: 'in_progress',
    createdAt: '2024-06-05',
    startedAt: '2024-06-05',
    documentItems: [
      { documentId: 'd3', status: 'in_progress', comment: '', updatedAt: '2024-06-10' },
      { documentId: 'd4', status: 'rejected', comment: 'Необходимо скорректировать фасады', updatedAt: '2024-06-20' },
      { documentId: 'd7', status: 'approved', comment: 'Согласован без замечаний', updatedAt: '2024-07-01' },
    ],
    steps: [
      {
        id: 'rs5', order: 1, approver: 'Козлова Елена Владимировна', role: 'Нормоконтроль',
        department: 'Отдел нормоконтроля',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 315',
        phone: '+7 (495) 123-45-67 доб. 315',
        email: 'kozlova@org.ru',
        approverNotes: 'Проверка соответствия оформления ГОСТ Р 21.101-2020',
        deadline: '2024-06-15', status: 'approved', comment: 'Оформление соответствует ГОСТ', completedAt: '2024-06-12',
        attachments: [
          { id: 'a4', name: 'ПЗ-001_v1.0.pdf', fileType: 'pdf', size: '3.1 МБ', uploadedAt: '2024-06-05', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Направлен на нормоконтроль' },
          { id: 'a5', name: 'АР-001_v1.0.pdf', fileType: 'pdf', size: '8.7 МБ', uploadedAt: '2024-06-05', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Чертежи АР' },
          { id: 'a6', name: 'ГП-001_v1.0.dwg', fileType: 'dwg', size: '2.4 МБ', uploadedAt: '2024-06-05', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Исходник генплана' },
        ],
      },
      {
        id: 'rs6', order: 2, approver: 'Сидоров Дмитрий Николаевич', role: 'ГИП',
        department: 'ГИП',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 401',
        phone: '+7 (495) 123-45-67 доб. 401',
        email: 'sidorov@org.ru',
        approverNotes: 'Согласование архитектурных решений по ГК-2024-0152',
        deadline: '2024-06-25', status: 'in_progress', comment: '',
        attachments: [],
      },
      {
        id: 'rs7', order: 3, approver: 'Морозова Ольга Игоревна', role: 'Руководитель',
        department: 'Руководство',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 101',
        phone: '+7 (495) 123-45-67 доб. 101',
        email: 'morozova@org.ru',
        approverNotes: 'Финальное утверждение',
        deadline: '2024-07-05', status: 'pending', comment: '',
        attachments: [],
      },
    ],
  },
  {
    id: 'r5',
    name: 'Комплект ГП — Генплан',
    documentIds: ['d7'],
    documentId: 'd7',
    documentName: 'Комплект ГП — Генплан',
    type: 'sequential',
    status: 'completed',
    createdAt: '2024-06-20',
    startedAt: '2024-06-20',
    completedAt: '2024-07-01',
    documentItems: [
      { documentId: 'd7', status: 'approved', comment: 'Согласован', updatedAt: '2024-07-01' },
    ],
    steps: [
      {
        id: 'rs10', order: 1, approver: 'Козлова Елена Владимировна', role: 'Нормоконтроль',
        department: 'Отдел нормоконтроля',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 315',
        phone: '+7 (495) 123-45-67 доб. 315',
        email: 'kozlova@org.ru',
        approverNotes: 'Нормоконтроль ГП',
        deadline: '2024-06-28', status: 'approved', comment: 'Замечаний нет', completedAt: '2024-06-25',
        attachments: [
          { id: 'a7', name: 'ГП-001_v1.0.pdf', fileType: 'pdf', size: '1.8 МБ', uploadedAt: '2024-06-20', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'PDF для нормоконтроля' },
        ],
      },
      {
        id: 'rs11', order: 2, approver: 'Сидоров Дмитрий Николаевич', role: 'ГИП',
        department: 'ГИП',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 401',
        phone: '+7 (495) 123-45-67 доб. 401',
        email: 'sidorov@org.ru',
        approverNotes: 'Согласование генплана',
        deadline: '2024-07-03', status: 'approved', comment: 'Согласован', completedAt: '2024-07-01',
        attachments: [],
      },
    ],
  },
  {
    id: 'r6',
    name: 'Комплект ТО — Обследование ГК-2024-0237',
    documentIds: ['d8'],
    documentId: 'd8',
    documentName: 'Комплект ТО — Обследование ГК-2024-0237',
    type: 'sequential',
    status: 'completed',
    createdAt: '2024-04-01',
    startedAt: '2024-04-01',
    completedAt: '2024-04-30',
    documentItems: [
      { documentId: 'd8', status: 'approved', comment: 'Выпущен', updatedAt: '2024-04-30' },
    ],
    steps: [
      {
        id: 'rs12', order: 1, approver: 'Сидоров Дмитрий Николаевич', role: 'ГИП',
        department: 'ГИП',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 401',
        phone: '+7 (495) 123-45-67 доб. 401',
        email: 'sidorov@org.ru',
        approverNotes: 'Согласование отчёта об обследовании',
        deadline: '2024-04-20', status: 'approved', comment: 'Согласован', completedAt: '2024-04-18',
        attachments: [
          { id: 'a8', name: 'ТО-001_ГК-2237_v1.0.pdf', fileType: 'pdf', size: '9.3 МБ', uploadedAt: '2024-04-01', uploadedBy: 'Петрова М.С.', version: '1.0', comment: 'Технический отчёт об обследовании' },
        ],
      },
      {
        id: 'rs13', order: 2, approver: 'Морозова Ольга Игоревна', role: 'Руководитель',
        department: 'Руководство',
        address: '115432, г. Москва, ул. Ленина, д. 45, каб. 101',
        phone: '+7 (495) 123-45-67 доб. 101',
        email: 'morozova@org.ru',
        approverNotes: 'Утверждение ТО',
        deadline: '2024-04-30', status: 'approved', comment: 'Утверждено', completedAt: '2024-04-30',
        attachments: [],
      },
    ],
  },
];

export const TRANSFER_RECORDS: TransferRecord[] = [
  {
    id: 'tr1', documentId: 'd1', documentName: 'ТО об инж.-геодезических изысканиях', documentDesignation: 'ГК-2024-0152-ТО-001',
    documentVersion: '1.0',
    type: 'transfer', method: 'electronic', sender: 'Иванов Алексей Петрович', recipient: 'Козлова Елена Владимировна',
    date: '2024-02-15', letterNumber: 'ИСХ-2024-0112', copies: 1, notes: 'Электронная версия в формате PDF',
    status: 'received',
    attachments: [
      { id: 'ta1', name: 'ТО-001_v1.0.pdf', fileType: 'pdf', size: '4.2 МБ', uploadedAt: '2024-02-15', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Первая версия на нормоконтроль' },
    ],
  },
  {
    id: 'tr2', documentId: 'd1', documentName: 'ТО об инж.-геодезических изысканиях', documentDesignation: 'ГК-2024-0152-ТО-001',
    documentVersion: '2.0',
    type: 'transfer', method: 'courier', sender: 'ООО \"ПроектСтрой\"', recipient: 'Министерство строительства МО',
    date: '2024-03-01', letterNumber: 'ИСХ-2024-0145', copies: 3, notes: 'Подлинник + 2 копии',
    status: 'received',
    attachments: [
      { id: 'ta2', name: 'ТО-001_v2.0.pdf', fileType: 'pdf', size: '4.5 МБ', uploadedAt: '2024-03-01', uploadedBy: 'Иванов А.П.', version: '2.0', comment: 'Финальная версия после замечаний ГИП' },
      { id: 'ta3', name: 'Сопроводительное_письмо.pdf', fileType: 'pdf', size: '0.3 МБ', uploadedAt: '2024-03-01', uploadedBy: 'Иванов А.П.', comment: 'Сопроводительное письмо' },
    ],
  },
  {
    id: 'tr3', documentId: 'd7', documentName: 'ГП. Схема планировочной организации', documentDesignation: 'ГК-2024-0152-ГП-001',
    documentVersion: '1.0',
    type: 'transfer', method: 'electronic', sender: 'Иванов Алексей Петрович', recipient: 'Сидоров Дмитрий Николаевич',
    date: '2024-06-28', letterNumber: 'ВН-2024-0087', copies: 1, notes: '',
    status: 'received',
    attachments: [
      { id: 'ta4', name: 'ГП-001_v1.0.pdf', fileType: 'pdf', size: '1.8 МБ', uploadedAt: '2024-06-28', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'PDF генплана для согласования' },
      { id: 'ta5', name: 'ГП-001_v1.0.dwg', fileType: 'dwg', size: '2.4 МБ', uploadedAt: '2024-06-28', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'Исходник AutoCAD' },
    ],
  },
  {
    id: 'tr4', documentId: 'd4', documentName: 'АР. Общие данные', documentDesignation: 'ГК-2024-0152-АР-001',
    documentVersion: '1.0',
    type: 'return', method: 'electronic', sender: 'Сидоров Дмитрий Николаевич', recipient: 'Иванов Алексей Петрович',
    date: '2024-06-20', letterNumber: 'ВН-2024-0091', copies: 1, notes: 'Возвращён с замечаниями ГИП',
    status: 'received',
    attachments: [
      { id: 'ta6', name: 'Замечания_ГИП_АР-001.docx', fileType: 'docx', size: '0.8 МБ', uploadedAt: '2024-06-20', uploadedBy: 'Сидоров Д.Н.', comment: 'Замечания по фасадам' },
    ],
  },
  {
    id: 'tr5', documentId: 'd8', documentName: 'ТО о тех. обследовании конструкций', documentDesignation: 'ГК-2024-0237-ТО-001',
    documentVersion: '1.0',
    type: 'transfer', method: 'courier', sender: 'ООО \"ПроектСтрой\"', recipient: 'АО \"Промышленный Холдинг\"',
    date: '2024-05-01', letterNumber: 'ИСХ-2024-0168', copies: 2, notes: 'Подлинник + копия',
    status: 'received',
    attachments: [
      { id: 'ta7', name: 'ТО-001_ГК-2237_v1.0.pdf', fileType: 'pdf', size: '9.3 МБ', uploadedAt: '2024-05-01', uploadedBy: 'Петрова М.С.', version: '1.0', comment: 'Финальная версия ТО' },
    ],
  },
  {
    id: 'tr6', documentId: 'd3', documentName: 'ПЗ. Архитектурно-планировочные решения', documentDesignation: 'ГК-2024-0152-ПЗ-001',
    documentVersion: '1.0',
    type: 'transfer', method: 'electronic', sender: 'Иванов Алексей Петрович', recipient: 'Козлова Елена Владимировна',
    date: '2024-06-05', letterNumber: 'ВН-2024-0095', copies: 1, notes: '',
    status: 'received',
    attachments: [
      { id: 'ta8', name: 'ПЗ-001_v1.0.pdf', fileType: 'pdf', size: '3.1 МБ', uploadedAt: '2024-06-05', uploadedBy: 'Иванов А.П.', version: '1.0', comment: 'ПЗ на нормоконтроль' },
    ],
  },
];

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'task', title: 'Требуется согласование', message: 'Документ \"ПЗ. Архитектурно-планировочные решения\" ожидает вашего согласования', documentId: 'd3', createdAt: '2024-06-10T09:00:00', read: false, priority: 'high' },
  { id: 'n2', type: 'overdue', title: 'Просрочена дата передачи', message: 'Документ \"АР. Общие данные\" — дата передачи РП просрочена на 5 дней', documentId: 'd4', createdAt: '2024-06-18T08:00:00', read: false, priority: 'high' },
  { id: 'n3', type: 'alert', title: 'Замечание ГИП', message: 'По документу \"АР. Общие данные\" получены замечания. Требуется доработка.', documentId: 'd4', createdAt: '2024-06-20T14:30:00', read: false, priority: 'high' },
  { id: 'n4', type: 'info', title: 'Документ согласован', message: 'ГП \"Схема планировочной организации\" успешно прошёл согласование у ГИП', documentId: 'd7', createdAt: '2024-06-28T11:00:00', read: true, priority: 'medium' },
  { id: 'n5', type: 'task', title: 'Новое задание', message: 'Вам назначена разработка \"КР. Перекрытия и покрытия\" в срок до 31.08.2024', documentId: 'd9', createdAt: '2024-06-05T10:00:00', read: true, priority: 'medium' },
  { id: 'n6', type: 'overdue', title: 'Приближается срок сдачи', message: 'До сдачи \"КР. Фундаменты\" осталось 7 дней', documentId: 'd5', createdAt: '2024-06-11T09:00:00', read: false, priority: 'medium' },
  { id: 'n7', type: 'info', title: 'Версия 2.0 выпущена', message: 'Документ \"ТО об инж.-геодезических изысканиях\" — выпущена версия 2.0', documentId: 'd1', createdAt: '2024-03-01T16:00:00', read: true, priority: 'low' },
];

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Черновик',
  in_review: 'На согласовании',
  approved: 'Согласован',
  revision: 'На доработке',
  released: 'Выпущен',
  cancelled: 'Аннулирован',
  blocked: 'Заблокирован',
};

export const STATUS_COLORS: Record<DocumentStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  in_review: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  revision: 'bg-amber-100 text-amber-700',
  released: 'bg-indigo-100 text-indigo-700',
  cancelled: 'bg-red-100 text-red-600',
  blocked: 'bg-red-50 text-red-500',
};

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  active: 'Активный', completed: 'Завершён', suspended: 'Приостановлен', draft: 'Черновик',
};

export const CONTRACT_STATUS_COLORS: Record<ContractStatus, string> = {
  active: 'bg-green-100 text-green-700',
  completed: 'bg-indigo-100 text-indigo-700',
  suspended: 'bg-amber-100 text-amber-700',
  draft: 'bg-slate-100 text-slate-600',
};

export const ROLE_LABELS: Record<Role, string> = {
  executor: 'Исполнитель',
  approver: 'Согласующий',
  controller: 'Контролёр',
  manager: 'Руководитель',
  admin: 'Администратор',
};

export const getContractById = (id: string) => CONTRACTS.find(c => c.id === id);
export const getDocumentById = (id: string) => DOCUMENTS.find(d => d.id === id);
export const getRouteById = (id: string) => APPROVAL_ROUTES.find(r => r.id === id);
export const getDocumentTypeById = (id: string) => GOST_DOCUMENT_TYPES.find(t => t.id === id);
export const getStageForDocument = (doc: ODDocument) => {
  const contract = CONTRACTS.find(c => c.id === doc.contractId);
  return contract?.stages.find(s => s.id === doc.stageId);
};
export const getSubstageForDocument = (doc: ODDocument) => {
  const stage = getStageForDocument(doc);
  return stage?.substages.find(ss => ss.id === doc.substageId);
};
export const getTransferRecordsForDocument = (docId: string) =>
  TRANSFER_RECORDS.filter(r => r.documentId === docId);
export const getRouteForDocument = (doc: ODDocument) =>
  doc.routeId ? APPROVAL_ROUTES.find(r => r.id === doc.routeId) : APPROVAL_ROUTES.find(r => r.documentIds.includes(doc.id));

export interface RegistryBootstrapData {
  contracts: Contract[];
  documents: ODDocument[];
  documentTypes: GostDocumentType[];
  approvalRoutes: ApprovalRoute[];
  transferJournal: TransferRecord[];
}

export function hydrateRegistryData(data: RegistryBootstrapData) {
  CONTRACTS.splice(0, CONTRACTS.length, ...data.contracts);
  DOCUMENTS.splice(0, DOCUMENTS.length, ...data.documents);
  GOST_DOCUMENT_TYPES.splice(0, GOST_DOCUMENT_TYPES.length, ...data.documentTypes);
  APPROVAL_ROUTES.splice(0, APPROVAL_ROUTES.length, ...data.approvalRoutes);
  TRANSFER_RECORDS.splice(0, TRANSFER_RECORDS.length, ...data.transferJournal);
}
