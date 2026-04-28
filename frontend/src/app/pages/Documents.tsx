import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  Search, Plus, Download, FileText, AlertCircle, AlertTriangle,
  SlidersHorizontal, ChevronDown, ChevronUp, Send, History,
  MessageSquare, User, Calendar, Paperclip, Check, X, Clock,
  ExternalLink, MapPin, Phone, Mail, Info, Tag
} from 'lucide-react';
import {
  DOCUMENTS, CONTRACTS,
  DocumentStatus,
  getContractById, getSubstageForDocument,
  getTransferRecordsForDocument, getRouteForDocument
} from '../data/mockData';
import { DocumentStatusBadge } from '../components/StatusBadge';

type DocTab = 'attrs' | 'route' | 'versions' | 'attachments' | 'comments';

const FILE_TYPE_COLORS: Record<string, string> = {
  pdf: 'bg-red-50 text-red-700',
  dwg: 'bg-orange-50 text-orange-700',
  docx: 'bg-blue-50 text-blue-700',
  xlsx: 'bg-green-50 text-green-700',
  zip: 'bg-purple-50 text-purple-700',
  jpg: 'bg-pink-50 text-pink-700',
  png: 'bg-pink-50 text-pink-700',
};

const STATUS_FILTERS: Array<{ value: DocumentStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'draft', label: 'Черновик' },
  { value: 'in_review', label: 'На согласовании' },
  { value: 'approved', label: 'Согласован' },
  { value: 'revision', label: 'На доработке' },
  { value: 'released', label: 'Выпущен' },
  { value: 'blocked', label: 'Заблокирован' },
];

function RouteStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Ожидает', cls: 'bg-slate-100 text-slate-600' },
    in_progress: { label: 'В процессе', cls: 'bg-blue-100 text-blue-700' },
    approved: { label: 'Согласован', cls: 'bg-green-100 text-green-700' },
    rejected: { label: 'Отклонён', cls: 'bg-red-100 text-red-700' },
  };
  const s = map[status] || map.pending;
  return <span className={`text-xs px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>;
}

function DocCardExpanded({ doc }: { doc: typeof DOCUMENTS[0] }) {
  const [tab, setTab] = useState<DocTab>('attrs');
  const transfers = getTransferRecordsForDocument(doc.id);
  const route = getRouteForDocument(doc);
  const docItem = route?.documentItems.find(di => di.documentId === doc.id);

  const routeAttachments = route?.steps.flatMap(s => s.attachments) ?? [];
  const transferAttachments = transfers.flatMap(t => t.attachments);
  const uniqueAttachments = [...routeAttachments, ...transferAttachments].filter(
    (a, i, arr) => arr.findIndex(x => x.id === a.id) === i
  );

  // Merged version timeline (doc versions + transfer records)
  const versionTimeline: Array<{
    type: 'version' | 'transfer';
    date: string;
    label: string;
    author: string;
    comment: string;
    version?: string;
    status?: string;
    transferType?: string;
    letterNumber?: string;
    attachments?: typeof transferAttachments;
  }> = [
    ...doc.versions.map(v => ({
      type: 'version' as const,
      date: v.date,
      label: `Версия ${v.version}`,
      author: v.author,
      comment: v.comment,
      version: v.version,
      status: v.status,
    })),
    ...transfers.map(t => ({
      type: 'transfer' as const,
      date: t.date,
      label: t.type === 'transfer' ? `Передача → ${t.recipient.split(' ').slice(0, 2).join(' ')}` : `Возврат ← ${t.sender.split(' ').slice(0, 2).join(' ')}`,
      author: t.sender,
      comment: t.notes || '',
      version: t.documentVersion,
      letterNumber: t.letterNumber,
      transferType: t.type,
      attachments: t.attachments,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const tabs: Array<{ key: DocTab; label: string; icon: any; count?: number }> = [
    { key: 'attrs', label: 'Атрибуты', icon: Info },
    { key: 'route', label: 'Маршрут', icon: Send, count: route ? route.steps.length : undefined },
    { key: 'versions', label: 'Версии и передачи', icon: History, count: versionTimeline.length || undefined },
    { key: 'attachments', label: 'Вложения', icon: Paperclip, count: uniqueAttachments.length || undefined },
    { key: 'comments', label: 'Комментарии', icon: MessageSquare },
  ];

  return (
    <div className="border-t border-slate-100 bg-slate-50/50">
      {/* Tab bar */}
      <div className="flex gap-0.5 px-5 pt-3 overflow-x-auto">
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-lg text-xs whitespace-nowrap transition-colors border border-b-0 ${
              tab === key
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'bg-transparent text-slate-500 border-transparent hover:text-slate-700 hover:bg-white/60'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            {count !== undefined && count > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${tab === key ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'}`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-100 mx-5 mb-5 rounded-b-xl rounded-tr-xl p-4 shadow-sm">

        {/* ===== АТРИБУТЫ ===== */}
        {tab === 'attrs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {[
              { label: 'Уникальное обозначение', value: doc.uniqueDesignation },
              { label: 'Код типа документа', value: doc.documentTypeCode },
              { label: 'Версия', value: doc.version },
              { label: 'Исполнитель', value: doc.executor },
              { label: 'Проверил', value: doc.checker || '—' },
              { label: 'Утвердил', value: doc.approvedBy || '—' },
              { label: 'Ответственный', value: doc.responsiblePerson ? `${doc.responsiblePerson} (${doc.responsibleRole})` : '—' },
              { label: 'Листов', value: doc.sheets ? String(doc.sheets) : '—' },
              { label: 'Формат', value: doc.format || '—' },
              { label: 'ГОСТ', value: doc.gostCode || '—' },
              { label: 'Гриф', value: doc.classification || '—' },
              { label: 'Дата сведений', value: doc.infoDate1 || '—' },
              { label: 'Дата передачи РП', value: doc.rpDeliveryDate1 || '—' },
              { label: 'Дата передачи пакета', value: doc.packageLetterTransferDate || '—' },
              { label: 'Создан', value: doc.createdAt },
              { label: 'Обновлён', value: doc.updatedAt },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-start py-1.5 border-b border-slate-50 last:border-0">
                <span className="text-xs text-slate-400 w-44 shrink-0">{label}</span>
                <span className="text-xs text-slate-700">{value}</span>
              </div>
            ))}
            {doc.notes && (
              <div className="col-span-2 mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-xs text-slate-400">Примечание: </span>
                <span className="text-xs text-slate-600">{doc.notes}</span>
              </div>
            )}
            {doc.revisionComment && (
              <div className="col-span-2 mt-1 p-2.5 bg-amber-50 rounded-lg border border-amber-100">
                <span className="text-xs text-amber-600 font-medium">Замечание на доработку: </span>
                <span className="text-xs text-amber-700">{doc.revisionComment}</span>
              </div>
            )}
          </div>
        )}

        {/* ===== МАРШРУТ ===== */}
        {tab === 'route' && (
          <div className="space-y-4">
            {route ? (
              <>
                {/* Package info */}
                <div className="flex items-start justify-between gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <div>
                    <div className="text-xs font-medium text-blue-700 mb-0.5">Комплект маршрута</div>
                    <div className="text-sm text-blue-800">{route.name}</div>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="text-xs text-blue-600">{route.type === 'sequential' ? 'Последовательный' : 'Параллельный'}</span>
                      <span className="text-xs text-blue-500">·</span>
                      <span className="text-xs text-blue-600">{route.documentIds.length} документов в комплекте</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <RouteStatusBadge status={route.status} />
                  </div>
                </div>

                {/* This document's status in the package */}
                {docItem && (
                  <div className="p-3 border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500 mb-1.5">Статус документа в комплекте:</div>
                    <div className="flex items-center gap-3">
                      <RouteStatusBadge status={docItem.status} />
                      {docItem.comment && <span className="text-xs text-slate-600">{docItem.comment}</span>}
                      {docItem.updatedAt && <span className="text-xs text-slate-400 ml-auto">Обновлено: {docItem.updatedAt}</span>}
                    </div>
                  </div>
                )}

                {/* Approver steps */}
                <div>
                  <div className="text-xs font-medium text-slate-600 mb-3">Цепочка согласов��ния:</div>
                  <div className="space-y-0">
                    {route.steps.map((step, i) => (
                      <div key={step.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                            step.status === 'approved' ? 'bg-green-500 border-green-500 text-white' :
                            step.status === 'rejected' ? 'bg-red-500 border-red-500 text-white' :
                            step.status === 'in_progress' ? 'bg-blue-500 border-blue-500 text-white' :
                            'bg-white border-slate-200 text-slate-400'
                          }`}>
                            {step.status === 'approved' ? <Check className="w-3.5 h-3.5" /> :
                             step.status === 'rejected' ? <X className="w-3.5 h-3.5" /> :
                             step.status === 'in_progress' ? <Clock className="w-3 h-3" /> :
                             <span className="text-xs">{step.order}</span>}
                          </div>
                          {i < route.steps.length - 1 && (
                            <div className={`w-0.5 flex-1 min-h-5 ${step.status === 'approved' ? 'bg-green-200' : 'bg-slate-100'}`} />
                          )}
                        </div>
                        <div className="pb-4 flex-1 min-w-0">
                          <div className="flex items-start gap-2 flex-wrap">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium text-slate-700">{step.approver}</span>
                                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{step.role}</span>
                              </div>
                              <div className="flex items-center gap-3 mt-1 flex-wrap">
                                {step.email && (
                                  <span className="flex items-center gap-1 text-xs text-slate-400">
                                    <Mail className="w-3 h-3" />{step.email}
                                  </span>
                                )}
                                {step.phone && (
                                  <span className="flex items-center gap-1 text-xs text-slate-400">
                                    <Phone className="w-3 h-3" />{step.phone}
                                  </span>
                                )}
                              </div>
                              {step.address && (
                                <div className="flex items-start gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-slate-300 mt-0.5 shrink-0" />
                                  <span className="text-xs text-slate-400">{step.address}</span>
                                </div>
                              )}
                              {step.approverNotes && (
                                <div className="mt-1 text-xs text-slate-500 italic">{step.approverNotes}</div>
                              )}
                              <div className="text-xs text-slate-400 mt-0.5">Срок: {step.deadline}</div>
                              {step.comment && (
                                <div className="mt-1.5 p-2 bg-slate-50 rounded border-l-2 border-slate-300">
                                  <span className="text-xs text-slate-400">Комментарий: </span>
                                  <span className="text-xs text-slate-600">{step.comment}</span>
                                </div>
                              )}
                              {step.attachments.length > 0 && (
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                  {step.attachments.map(att => (
                                    <span key={att.id} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-50 text-slate-600'}`}>
                                      <Paperclip className="w-2.5 h-2.5" />{att.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            {step.completedAt && (
                              <span className="text-xs text-slate-400 shrink-0">{step.completedAt}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-6 text-slate-400">
                <Send className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                <p className="text-sm">Документ не включён ни в один маршрут</p>
                <Link to="/routes" className="mt-2 inline-flex items-center gap-1 text-blue-600 text-xs hover:underline">
                  <Plus className="w-3.5 h-3.5" /> Создать маршрут комплекта
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ===== ВЕРСИИ И ПЕРЕДАЧИ ===== */}
        {tab === 'versions' && (
          <div className="space-y-2">
            {versionTimeline.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <History className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                <p className="text-sm">История версий и передач пуста</p>
              </div>
            ) : versionTimeline.map((item, i) => (
              <div key={i} className={`flex gap-3 p-3 rounded-xl border ${
                item.type === 'transfer'
                  ? item.transferType === 'return' ? 'border-amber-100 bg-amber-50/40' : 'border-blue-100 bg-blue-50/30'
                  : 'border-slate-100 bg-white'
              }`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  item.type === 'version' ? 'bg-indigo-50' : item.transferType === 'return' ? 'bg-amber-50' : 'bg-blue-50'
                }`}>
                  {item.type === 'version'
                    ? <span className="text-xs font-bold text-indigo-600">v{item.version}</span>
                    : item.transferType === 'return'
                      ? <span className="text-xs font-bold text-amber-600">↩</span>
                      : <span className="text-xs font-bold text-blue-600">→</span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                    {item.type === 'version' && item.status && (
                      <DocumentStatusBadge status={item.status as any} size="sm" />
                    )}
                    {item.type === 'transfer' && item.letterNumber && (
                      <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">№ {item.letterNumber}</span>
                    )}
                    <span className="text-xs text-slate-400 ml-auto">{item.date}</span>
                  </div>
                  <div className="text-xs text-slate-500">Автор: {item.author}</div>
                  {item.comment && <div className="text-xs text-slate-600 mt-0.5">{item.comment}</div>}
                  {item.attachments && item.attachments.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {item.attachments.map(att => (
                        <span key={att.id} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-50 text-slate-600'}`}>
                          <Paperclip className="w-2.5 h-2.5" />{att.name}
                          {att.version && <span className="text-[10px] opacity-70">v{att.version}</span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== ВЛОЖЕНИЯ ===== */}
        {tab === 'attachments' && (
          <div className="space-y-2">
            {uniqueAttachments.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <Paperclip className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                <p className="text-sm">Нет прикреплённых файлов</p>
              </div>
            ) : uniqueAttachments.map(att => (
              <div key={att.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors group">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-50 text-slate-600'}`}>
                  <span className="text-xs font-bold uppercase">{att.fileType}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-700 truncate">{att.name}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span>{att.size}</span>
                    {att.version && <><span>·</span><span>v{att.version}</span></>}
                    <span>·</span>
                    <span>{att.uploadedAt}</span>
                    <span>·</span>
                    <span>{att.uploadedBy}</span>
                  </div>
                  {att.comment && <div className="text-xs text-slate-500 mt-0.5">{att.comment}</div>}
                </div>
                <button className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs text-blue-600 hover:underline shrink-0 transition-opacity">
                  <Download className="w-3.5 h-3.5" /> Скачать
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ===== КОММЕНТАРИИ ===== */}
        {tab === 'comments' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-sm text-slate-400 text-center">Нет комментариев к этому документу</div>
            <div className="flex gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
                <span className="text-xs text-white font-medium">И</span>
              </div>
              <div className="flex-1">
                <textarea
                  rows={2}
                  placeholder="Добавить комментарий..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
                />
                <button className="mt-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors">Отправить</button>
              </div>
            </div>
          </div>
        )}

        {/* Open full card link */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
          <Link to={`/documents/${doc.id}`} className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
            <ExternalLink className="w-3.5 h-3.5" /> Открыть полную карточку
          </Link>
        </div>
      </div>
    </div>
  );
}

function DocCard({ doc }: { doc: typeof DOCUMENTS[0] }) {
  const [expanded, setExpanded] = useState(false);
  const contract = getContractById(doc.contractId);
  const substage = getSubstageForDocument(doc);
  const isOverdue = doc.status === 'blocked' || (doc.needsRevision && doc.status === 'revision');
  const hasAttachments = getTransferRecordsForDocument(doc.id).some(t => t.attachments.length > 0);

  const borderColor =
    doc.status === 'released' ? 'border-l-indigo-400' :
    doc.status === 'approved' ? 'border-l-green-400' :
    doc.status === 'in_review' ? 'border-l-blue-400' :
    doc.status === 'revision' ? 'border-l-amber-400' :
    doc.status === 'blocked' ? 'border-l-red-400' :
    'border-l-slate-200';

  return (
    <div className={`bg-white rounded-xl border border-slate-100 border-l-4 ${borderColor} shadow-sm overflow-hidden transition-shadow hover:shadow-md`}>
      <button
        className="w-full text-left"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="px-5 py-4">
          <div className="flex items-start gap-4">
            {/* Type badge */}
            <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-indigo-600">{doc.documentTypeCode}</span>
            </div>

            {/* Main info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <DocumentStatusBadge status={doc.status} size="sm" />
                    <span className="font-mono text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {doc.uniqueDesignation}
                    </span>
                    <span className="text-xs text-slate-400">v{doc.version}</span>
                    {isOverdue && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                    {doc.status === 'blocked' && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
                    {hasAttachments && <Paperclip className="w-3.5 h-3.5 text-slate-400" title="Есть вложения" />}
                  </div>
                  <div className="text-sm text-slate-800 leading-snug mb-2">{doc.name}</div>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />{doc.executor.split(' ')[0]} {doc.executor.split(' ')[1]?.[0]}.
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      <span className="text-blue-600">{contract?.code}</span>
                    </span>
                    {substage && (
                      <span className="text-slate-400">Подэтап {substage.number}</span>
                    )}
                    {doc.infoDate1 && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />{doc.infoDate1}
                      </span>
                    )}
                    {doc.responsibleRole && (
                      <span className="text-slate-400 italic">{doc.responsibleRole}</span>
                    )}
                  </div>
                </div>
                {/* Expand icon */}
                <div className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${expanded ? 'bg-blue-50 text-blue-600' : 'text-slate-300 hover:text-slate-500'}`}>
                  {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </button>

      {expanded && <DocCardExpanded doc={doc} />}
    </div>
  );
}

export default function Documents() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [contractFilter, setContractFilter] = useState(searchParams.get('contract') || 'all');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = DOCUMENTS.filter(d => {
    const matchSearch = !search ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.uniqueDesignation.toLowerCase().includes(search.toLowerCase()) ||
      d.executor.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchContract = contractFilter === 'all' || d.contractId === contractFilter;
    return matchSearch && matchStatus && matchContract;
  });

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-slate-800">Реестр документов</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {filtered.length} документов — карточки с деталями по клику
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" /> Экспорт ОД
          </button>
          <Link
            to="/documents/new"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Создать документ
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-3 space-y-3">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по наименованию, обозначению, исполнителю..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>
          <select
            value={contractFilter}
            onChange={e => setContractFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
          >
            <option value="all">Все ГК</option>
            {CONTRACTS.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm transition-colors ${showFilters ? 'border-blue-400 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <SlidersHorizontal className="w-4 h-4" /> Фильтры
          </button>
        </div>
        {/* Status filters */}
        <div className="flex gap-1.5 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${statusFilter === f.value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {f.label}
              {f.value !== 'all' && (
                <span className="ml-1.5 opacity-70">
                  {DOCUMENTS.filter(d => d.status === f.value).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 text-xs text-slate-500 px-1">
        <span className="flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 text-red-500" /> Заблокировано: {DOCUMENTS.filter(d => d.status === 'blocked').length}</span>
        <span className="flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> На доработке: {DOCUMENTS.filter(d => d.status === 'revision').length}</span>
        <span className="flex items-center gap-1"><Paperclip className="w-3.5 h-3.5 text-slate-400" /> Нажмите на карточку для раскрытия деталей</span>
      </div>

      {/* Card list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
            <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400">Документы не найдены</p>
            <Link to="/documents/new" className="mt-2 inline-block text-blue-600 text-sm hover:underline">+ Создать первый документ</Link>
          </div>
        ) : filtered.map(doc => (
          <DocCard key={doc.id} doc={doc} />
        ))}
      </div>

      {filtered.length > 0 && (
        <div className="text-xs text-slate-400 text-right">
          Показано {filtered.length} из {DOCUMENTS.length} документов
        </div>
      )}
    </div>
  );
}