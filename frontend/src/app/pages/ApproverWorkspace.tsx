import React, { useState } from 'react';
import { Link } from 'react-router';
import {
  FileText, Clock, CheckCircle2, AlertTriangle, AlertCircle,
  User, Tag, Calendar, MessageSquare, Paperclip, Upload,
  ChevronDown, ChevronUp, ExternalLink, Info, Send,
  BarChart2, RefreshCw, Check
} from 'lucide-react';
import {
  DOCUMENTS, APPROVAL_ROUTES, TRANSFER_RECORDS,
  getContractById, getSubstageForDocument, getRouteForDocument,
  USERS, STATUS_LABELS, STATUS_COLORS
} from '../data/mockData';
import { useApp } from '../context/AppContext';
import { DocumentStatusBadge } from '../components/StatusBadge';

const FILE_TYPE_COLORS: Record<string, string> = {
  pdf: 'bg-red-50 text-red-700',
  dwg: 'bg-orange-50 text-orange-700',
  docx: 'bg-blue-50 text-blue-700',
  xlsx: 'bg-green-50 text-green-700',
  zip: 'bg-purple-50 text-purple-700',
  jpg: 'bg-pink-50 text-pink-700',
};

function ResponsibleDocCard({ doc }: { doc: typeof DOCUMENTS[0] }) {
  const [expanded, setExpanded] = useState(false);
  const [comment, setComment] = useState('');
  const contract = getContractById(doc.contractId);
  const substage = getSubstageForDocument(doc);
  const route = getRouteForDocument(doc);
  const transfers = TRANSFER_RECORDS.filter(t => t.documentId === doc.id);
  const allAttachments = transfers.flatMap(t => t.attachments);

  const routeStep = route?.steps.find(s => s.status === 'in_progress' || s.status === 'pending');

  const isOverdue = doc.needsRevision && doc.status === 'revision';
  const isBlocked = doc.status === 'blocked';

  const borderColor =
    doc.status === 'released' ? 'border-l-indigo-400' :
    doc.status === 'approved' ? 'border-l-green-400' :
    doc.status === 'in_review' ? 'border-l-blue-400' :
    doc.status === 'revision' ? 'border-l-amber-400' :
    doc.status === 'blocked' ? 'border-l-red-400' :
    'border-l-slate-200';

  return (
    <div className={`bg-white rounded-xl border border-slate-100 border-l-4 ${borderColor} shadow-sm overflow-hidden`}>
      <button className="w-full text-left" onClick={() => setExpanded(e => !e)}>
        <div className="px-5 py-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-indigo-600">{doc.documentTypeCode}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <DocumentStatusBadge status={doc.status} size="sm" />
                    <span className="font-mono text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{doc.uniqueDesignation}</span>
                    {isOverdue && <span className="flex items-center gap-0.5 text-xs text-amber-600"><AlertTriangle className="w-3 h-3" /> Требует доработки</span>}
                    {isBlocked && <span className="flex items-center gap-0.5 text-xs text-red-600"><AlertCircle className="w-3 h-3" /> Заблокирован</span>}
                  </div>
                  <div className="text-sm font-medium text-slate-800 mb-1.5">{doc.name}</div>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                      <User className="w-3 h-3" /> Ответственный: {doc.responsibleRole || 'Исполнитель'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" /><span className="text-blue-600">{contract?.code}</span>
                    </span>
                    {substage && <span>Подэтап {substage.number}</span>}
                    {doc.infoDate1 && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{doc.infoDate1}</span>}
                    {allAttachments.length > 0 && (
                      <span className="flex items-center gap-0.5 text-slate-400">
                        <Paperclip className="w-3 h-3" />{allAttachments.length}
                      </span>
                    )}
                  </div>
                  {/* Route next step info */}
                  {routeStep && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg w-fit">
                      <Clock className="w-3 h-3" />
                      Следующий шаг: {routeStep.approver} · Срок: {routeStep.deadline}
                    </div>
                  )}
                  {doc.revisionComment && (
                    <div className="mt-2 p-2 bg-amber-50 rounded-lg border border-amber-100">
                      <span className="text-xs text-amber-600 font-medium">Замечание: </span>
                      <span className="text-xs text-amber-700">{doc.revisionComment}</span>
                    </div>
                  )}
                </div>
                <div className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${expanded ? 'bg-blue-50 text-blue-600' : 'text-slate-300'}`}>
                  {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 space-y-4">
          {/* Quick actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/documents/${doc.id}`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Открыть карточку
            </Link>
            {(doc.status === 'draft' || doc.status === 'revision') && (
              <button className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg text-xs hover:bg-blue-100 transition-colors">
                <Send className="w-3.5 h-3.5" /> Отправить на согласование
              </button>
            )}
            {doc.status === 'revision' && (
              <button className="flex items-center gap-1.5 px-3 py-1.5 border border-amber-200 bg-amber-50 text-amber-700 rounded-lg text-xs hover:bg-amber-100 transition-colors">
                <RefreshCw className="w-3.5 h-3.5" /> Отметить как доработан
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Attributes summary */}
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600 mb-2">Ключевые атрибуты</div>
              {[
                { label: 'Версия', value: doc.version },
                { label: 'Листов', value: doc.sheets ? String(doc.sheets) : '—' },
                { label: 'Формат', value: doc.format || '—' },
                { label: 'ГОСТ', value: doc.gostCode || '—' },
                { label: 'Исполнитель', value: doc.executor },
                { label: 'Проверил', value: doc.checker || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center text-xs">
                  <span className="text-slate-400 w-28 shrink-0">{label}</span>
                  <span className="text-slate-700">{value}</span>
                </div>
              ))}
            </div>

            {/* Dates */}
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600 mb-2">Даты ОД</div>
              {[
                { label: 'Дата сведений', value: doc.infoDate1 || '—' },
                { label: 'Передача РП', value: doc.rpDeliveryDate1 || '—' },
                { label: 'Передача пакета', value: doc.packageLetterTransferDate || '—' },
                { label: 'Создан', value: doc.createdAt },
                { label: 'Обновлён', value: doc.updatedAt },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center text-xs">
                  <span className="text-slate-400 w-28 shrink-0">{label}</span>
                  <span className={`${value === '—' ? 'text-slate-300' : 'text-slate-700'}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transfer/attachments */}
          {transfers.length > 0 && (
            <div>
              <div className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1">
                <Paperclip className="w-3.5 h-3.5" /> Переданные файлы ({allAttachments.length})
              </div>
              <div className="space-y-1">
                {transfers.map(t => (
                  <div key={t.id} className="p-2.5 border border-slate-100 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${t.type === 'transfer' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
                        {t.type === 'transfer' ? '→ Передача' : '← Возврат'}
                      </span>
                      <span className="text-xs text-slate-500">{t.date}</span>
                      <span className="text-xs text-slate-400">{t.recipient}</span>
                      <span className="text-xs font-medium text-slate-600 ml-auto">v{t.documentVersion}</span>
                    </div>
                    {t.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {t.attachments.map(att => (
                          <button
                            key={att.id}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-100 text-slate-600'}`}
                          >
                            <Paperclip className="w-2.5 h-2.5" />{att.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comment box */}
          <div>
            <div className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" /> Добавить комментарий / примечание
            </div>
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Введите комментарий по документу..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
              />
              <button
                disabled={!comment.trim()}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white rounded-lg text-xs transition-colors self-start"
              >
                Сохранить
              </button>
            </div>
          </div>

          {/* Attach file */}
          <div>
            <div className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" /> Прикрепить новую версию файла
            </div>
            <div className="flex items-center gap-3 p-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-blue-300 transition-colors cursor-pointer group">
              <Upload className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition-colors" />
              <div>
                <div className="text-xs text-slate-500 group-hover:text-blue-600 transition-colors">Перетащите файл или нажмите для загрузки</div>
                <div className="text-xs text-slate-400">PDF, DWG, DOCX, XLSX до 100 МБ</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApproverWorkspace() {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'my' | 'in_review' | 'completed'>('my');

  // Documents where current user is responsible or executor
  const myDocs = DOCUMENTS.filter(d =>
    d.responsiblePerson === currentUser?.name ||
    d.executor === currentUser?.name
  );

  const inReviewDocs = DOCUMENTS.filter(d => d.status === 'in_review');
  const completedDocs = DOCUMENTS.filter(d => d.status === 'released' && (
    d.responsiblePerson === currentUser?.name || d.executor === currentUser?.name
  ));

  const overdueDocs = myDocs.filter(d => d.needsRevision || d.status === 'blocked' || d.status === 'revision');
  const activeDocs = myDocs.filter(d => d.status === 'in_review' || d.status === 'draft');

  const tabs = [
    { key: 'my', label: 'Мои документы', count: myDocs.length },
    { key: 'in_review', label: 'На согласовании', count: inReviewDocs.length },
    { key: 'completed', label: 'Завершённые', count: completedDocs.length },
  ];

  const displayDocs =
    activeTab === 'my' ? myDocs :
    activeTab === 'in_review' ? inReviewDocs :
    completedDocs;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-slate-800">Рабочее место ответственного</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Документы, по которым вы назначены ответственным или исполнителем
          </p>
        </div>
        {currentUser && (
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-medium text-slate-700">{currentUser.name}</div>
              <div className="text-xs text-slate-400">{currentUser.department}</div>
            </div>
          </div>
        )}
      </div>

      {/* Assignment banner */}
      {myDocs.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <Info className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-medium text-blue-800 mb-0.5">
              Вы назначены ответственным за {myDocs.length} документ{myDocs.length === 1 ? '' : myDocs.length < 5 ? 'а' : 'ов'}
            </div>
            <div className="text-xs text-blue-600">
              {activeDocs.length > 0 && `${activeDocs.length} в работе · `}
              {overdueDocs.length > 0 && `${overdueDocs.length} требуют внимания · `}
              {completedDocs.length > 0 && `${completedDocs.length} завершены`}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Всего назначено',
            value: myDocs.length,
            color: 'bg-slate-50 border-slate-100',
            valueColor: 'text-slate-700',
            icon: FileText,
          },
          {
            label: 'В работе (черновик / согл.)',
            value: activeDocs.length,
            color: 'bg-blue-50 border-blue-100',
            valueColor: 'text-blue-600',
            icon: Clock,
          },
          {
            label: 'Требуют внимания',
            value: overdueDocs.length,
            color: 'bg-amber-50 border-amber-100',
            valueColor: 'text-amber-600',
            icon: AlertTriangle,
          },
          {
            label: 'Завершены (выпущены)',
            value: completedDocs.length,
            color: 'bg-green-50 border-green-100',
            valueColor: 'text-green-600',
            icon: CheckCircle2,
          },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-xl p-4 flex items-center gap-3`}>
            <s.icon className={`w-8 h-8 opacity-30 ${s.valueColor}`} />
            <div>
              <div className={`text-2xl font-semibold ${s.valueColor}`}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === t.key ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            {t.label}
            {t.count > 0 && (
              <span className={`text-xs w-5 h-5 rounded-full flex items-center justify-center ${activeTab === t.key ? 'bg-blue-600 text-white' : 'bg-slate-300 text-slate-600'}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Document list */}
      <div className="space-y-3">
        {displayDocs.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400">
              {activeTab === 'my'
                ? 'Вам не назначены документы в качестве ответственного'
                : activeTab === 'in_review'
                  ? 'Нет документов на согласовании'
                  : 'Нет завершённых документов'}
            </p>
            {activeTab === 'my' && (
              <p className="text-xs text-slate-400 mt-2">
                Назначение производится в Администрировании или при создании документа
              </p>
            )}
          </div>
        ) : displayDocs.map(doc => (
          <ResponsibleDocCard key={doc.id} doc={doc} />
        ))}
      </div>
    </div>
  );
}
