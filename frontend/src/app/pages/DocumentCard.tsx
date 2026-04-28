import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  ArrowLeft, ChevronRight, Edit, Send, RotateCcw, Download, History,
  MessageSquare, Check, X, AlertTriangle, Clock, FileText, Info,
  ChevronDown, ChevronUp, Plus, Paperclip, MapPin, Phone, Mail
} from 'lucide-react';
import {
  DOCUMENTS, getContractById, getStageForDocument, getSubstageForDocument,
  getRouteForDocument, getDocumentTypeById, getTransferRecordsForDocument,
  APPROVAL_ROUTES, STATUS_LABELS
} from '../data/mockData';
import { DocumentStatusBadge } from '../components/StatusBadge';

const ATTR_SECTIONS = [
  {
    title: 'Идентификация', fields: [
      { key: 'uniqueDesignation', label: 'Уникальное обозначение', mapTo: 'uniqueDesignation' },
      { key: 'documentTypeCode', label: 'Код типа документа', mapTo: 'documentTypeCode' },
      { key: 'version', label: 'Версия', mapTo: 'version' },
    ]
  },
  {
    title: 'Ответственные', fields: [
      { key: 'executor', label: 'Исполнитель (Разработчик)', mapTo: 'executor' },
      { key: 'checker', label: 'Проверил', mapTo: 'checker' },
      { key: 'approvedBy', label: 'Утвердил', mapTo: 'approvedBy' },
    ]
  },
  {
    title: 'Технические атрибуты', fields: [
      { key: 'sheets', label: 'Количество листов', mapTo: 'sheets' },
      { key: 'format', label: 'Формат', mapTo: 'format' },
      { key: 'gostCode', label: 'ГОСТ', mapTo: 'gostCode' },
      { key: 'classification', label: 'Гриф', mapTo: 'classification' },
    ]
  },
  {
    title: 'Даты ОД', fields: [
      { key: 'infoDate1', label: 'Дата сведений (info_date_1)', mapTo: 'infoDate1' },
      { key: 'rpDeliveryDate1', label: 'Дата передачи РП (rp_delivery_date_1)', mapTo: 'rpDeliveryDate1' },
      { key: 'packageLetterTransferDate', label: 'Дата передачи пакета (package_letter_transfer_date)', mapTo: 'packageLetterTransferDate' },
      { key: 'createdAt', label: 'Дата создания', mapTo: 'createdAt' },
      { key: 'updatedAt', label: 'Дата обновления', mapTo: 'updatedAt' },
    ]
  },
  {
    title: 'Дополнительно', fields: [
      { key: 'notes', label: 'Примечание', mapTo: 'notes' },
    ]
  },
];

const RouteStepItem = ({ step, isLast }: { step: any; isLast: boolean }) => (
  <div className="flex gap-3">
    <div className="flex flex-col items-center">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        step.status === 'approved' ? 'bg-green-500 text-white' :
        step.status === 'rejected' ? 'bg-red-500 text-white' :
        step.status === 'in_progress' ? 'bg-blue-500 text-white' :
        'bg-slate-100 text-slate-400'
      }`}>
        {step.status === 'approved' ? <Check className="w-4 h-4" /> :
         step.status === 'rejected' ? <X className="w-4 h-4" /> :
         step.status === 'in_progress' ? <Clock className="w-3.5 h-3.5" /> :
         <span className="text-xs">{step.order}</span>}
      </div>
      {!isLast && <div className="w-0.5 h-full bg-slate-100 mt-1" />}
    </div>
    <div className="pb-4 flex-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-slate-700">{step.approver}</span>
        <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{step.role}</span>
        {step.status === 'in_progress' && (
          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3" /> В работе
          </span>
        )}
      </div>
      <div className="text-xs text-slate-400 mt-0.5">Срок: {step.deadline}</div>
      {step.comment && (
        <div className="mt-1.5 p-2 bg-slate-50 rounded-lg text-xs text-slate-600 border-l-2 border-slate-200">
          <span className="text-slate-400">Комментарий: </span>{step.comment}
        </div>
      )}
      {step.completedAt && (
        <div className="text-xs text-slate-400 mt-1">Завершено: {step.completedAt}</div>
      )}
    </div>
  </div>
);

export default function DocumentCard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const doc = DOCUMENTS.find(d => d.id === id);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [revisionComment, setRevisionComment] = useState('');
  const [activeTab, setActiveTab] = useState<'attrs' | 'route' | 'versions' | 'comments'>('attrs');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Идентификация', 'Ответственные', 'Технические атрибуты', 'Даты ОД', 'Дополнительно']));

  if (!doc) return (
    <div className="p-6 text-center text-slate-400">Документ не найден</div>
  );

  const contract = getContractById(doc.contractId);
  const stage = getStageForDocument(doc);
  const substage = getSubstageForDocument(doc);
  const route = getRouteForDocument(doc);
  const docType = getDocumentTypeById(doc.documentTypeId);
  const transferRecords = getTransferRecordsForDocument(doc.id);

  const toggleSection = (title: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      next.has(title) ? next.delete(title) : next.add(title);
      return next;
    });
  };

  const canApprove = doc.status === 'in_review';
  const canSendToReview = doc.status === 'draft' || doc.status === 'revision';
  const canReturnForRevision = doc.status === 'in_review';
  const canRelease = doc.status === 'approved';

  const FILE_TYPE_COLORS: Record<string, string> = {
    pdf: 'bg-red-50 text-red-700',
    dwg: 'bg-orange-50 text-orange-700',
    docx: 'bg-blue-50 text-blue-700',
    xlsx: 'bg-green-50 text-green-700',
    zip: 'bg-purple-50 text-purple-700',
    jpg: 'bg-pink-50 text-pink-700',
  };

  return (
    <div className="p-6 space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
        <Link to="/documents" className="hover:text-blue-600 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Реестр документов
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={`/contracts/${contract?.id}`} className="hover:text-blue-600">{contract?.code}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-700 font-medium truncate max-w-xs">{doc.uniqueDesignation}</span>
      </div>

      {/* Document header */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-indigo-600">{doc.documentTypeCode}</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <DocumentStatusBadge status={doc.status} />
                {doc.needsRevision && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <AlertTriangle className="w-3 h-3" /> Требует доработки
                  </span>
                )}
              </div>
              <h2 className="text-slate-800 leading-snug mb-1">{doc.name}</h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                <span className="font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">{doc.uniqueDesignation}</span>
                <span>Версия {doc.version}</span>
                <span>•</span>
                <span>Обновлён: {doc.updatedAt}</span>
              </div>
            </div>
          </div>
          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {canSendToReview && (
              <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
                <Send className="w-3.5 h-3.5" /> На согласование
              </button>
            )}
            {canApprove && (
              <button className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors">
                <Check className="w-3.5 h-3.5" /> Согласовать
              </button>
            )}
            {canReturnForRevision && (
              <button
                onClick={() => setShowRevisionModal(true)}
                className="flex items-center gap-2 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Вернуть на доработку
              </button>
            )}
            {canRelease && (
              <button className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors">
                <Check className="w-3.5 h-3.5" /> Выпустить документ
              </button>
            )}
            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
              <Edit className="w-3.5 h-3.5" /> Редактировать
            </button>
            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Скачать
            </button>
          </div>
        </div>

        {/* Context bar */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <span className="text-xs text-slate-400">ГК</span>
            <div>
              <Link to={`/contracts/${contract?.id}`} className="text-blue-600 hover:underline font-medium text-xs">{contract?.code}</Link>
            </div>
          </div>
          <div>
            <span className="text-xs text-slate-400">Этап</span>
            <div className="text-slate-700 text-xs">{stage ? `${stage.number}. ${stage.name}` : '—'}</div>
          </div>
          <div>
            <span className="text-xs text-slate-400">Подэтап</span>
            <div className="text-slate-700 text-xs">{substage ? `${substage.number}. ${substage.name}` : '—'}</div>
          </div>
          <div>
            <span className="text-xs text-slate-400">Тип</span>
            <div className="text-slate-700 text-xs">{docType ? `${docType.code} — ${docType.name}` : doc.documentTypeCode}</div>
          </div>
        </div>

        {/* Revision comment */}
        {doc.revisionComment && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-amber-700">Замечание на доработку:</div>
              <div className="text-sm text-amber-600 mt-0.5">{doc.revisionComment}</div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-100">
          {[
            { key: 'attrs', label: 'Атрибуты ОД', icon: FileText },
            { key: 'route', label: 'Маршрут', icon: Send },
            { key: 'versions', label: 'Версии', icon: History },
            { key: 'comments', label: 'Комментарии', icon: MessageSquare },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-5 py-3 text-sm border-b-2 transition-colors ${activeTab === key ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* Атрибуты ОД */}
          {activeTab === 'attrs' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                <Info className="w-4 h-4 shrink-0" />
                Блок «Атрибуты ОД» — все поля из матрицы соответствия
              </div>
              {ATTR_SECTIONS.map(section => (
                <div key={section.title} className="border border-slate-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleSection(section.title)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-700">{section.title}</span>
                    {expandedSections.has(section.title)
                      ? <ChevronUp className="w-4 h-4 text-slate-400" />
                      : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </button>
                  {expandedSections.has(section.title) && (
                    <div className="divide-y divide-slate-50">
                      {section.fields.map(field => {
                        const value = (doc as any)[field.mapTo];
                        return (
                          <div key={field.key} className="flex items-center px-4 py-2.5 hover:bg-slate-50 transition-colors">
                            <span className="text-sm text-slate-500 w-64 shrink-0">{field.label}</span>
                            <span className={`text-sm flex-1 ${value ? 'text-slate-800' : 'text-slate-300'}`}>
                              {value !== null && value !== undefined && value !== '' ? String(value) : '—'}
                            </span>
                            <button className="text-xs text-slate-300 hover:text-blue-500 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Маршрут */}
          {activeTab === 'route' && (
            <div className="space-y-4">
              {route ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-slate-700">Маршрут согласования</span>
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                        route.status === 'completed' ? 'bg-green-100 text-green-700' :
                        route.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        route.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {route.status === 'completed' ? 'Завершён' : route.status === 'in_progress' ? 'В процессе' : route.status === 'rejected' ? 'Отклонён' : 'Ожидает'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{route.type === 'sequential' ? 'Последовательный' : 'Параллельный'}</span>
                  </div>
                  <div className="pl-2">
                    {route.steps.map((step, i) => (
                      <RouteStepItem key={step.id} step={step} isLast={i === route.steps.length - 1} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <Send className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                  <p>Маршрут согласования не назначен</p>
                  <button className="mt-3 flex items-center gap-1.5 text-blue-600 text-sm hover:underline mx-auto">
                    <Plus className="w-4 h-4" /> Назначить маршрут
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Версии */}
          {activeTab === 'versions' && (
            <div className="space-y-3">
              {doc.versions.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <History className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                  <p>История версий пуста</p>
                </div>
              ) : doc.versions.map(v => (
                <div key={v.version} className="flex items-start gap-3 p-3 border border-slate-100 rounded-xl">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-indigo-600">v{v.version}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-slate-700">{v.date}</span>
                      <DocumentStatusBadge status={v.status} size="sm" />
                    </div>
                    <div className="text-xs text-slate-500">Автор: {v.author}</div>
                    <div className="text-xs text-slate-600 mt-1">{v.comment}</div>
                  </div>
                  <button className="text-xs text-blue-600 hover:underline flex items-center gap-1 shrink-0">
                    <Download className="w-3 h-3" /> Скачать
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Комментарии */}
          {activeTab === 'comments' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl text-sm text-slate-500 text-center">
                Нет комментариев
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-xs text-white font-medium">И</span>
                </div>
                <div className="flex-1">
                  <textarea
                    rows={2}
                    placeholder="Добавить комментарий..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
                  />
                  <button className="mt-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors">Отправить</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Return for revision modal */}
      {showRevisionModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-slate-800 mb-2">Возврат на доработку</h3>
            <p className="text-sm text-slate-500 mb-4">Укажите причину возврата документа</p>
            <textarea
              rows={4}
              value={revisionComment}
              onChange={e => setRevisionComment(e.target.value)}
              placeholder="Опишите замечания и требуемые исправления..."
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowRevisionModal(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">Отмена</button>
              <button
                onClick={() => setShowRevisionModal(false)}
                disabled={!revisionComment.trim()}
                className="flex-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 text-white rounded-lg text-sm transition-colors"
              >
                Вернуть на доработку
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}