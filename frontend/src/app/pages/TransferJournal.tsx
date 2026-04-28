import React, { useState } from 'react';
import { Link } from 'react-router';
import {
  Plus, Search, Download, ArrowRight, ArrowLeft, FileText,
  Paperclip, ChevronDown, ChevronUp, Upload, X, Package, Tag
} from 'lucide-react';
import { TRANSFER_RECORDS, DOCUMENTS, TransferType, TransferMethod, Attachment } from '../data/mockData';

const METHOD_LABELS: Record<TransferMethod, string> = {
  electronic: 'Электронно', courier: 'Курьер', email: 'Email', hand: 'Лично'
};
const METHOD_COLORS: Record<TransferMethod, string> = {
  electronic: 'bg-blue-50 text-blue-700', courier: 'bg-indigo-50 text-indigo-700',
  email: 'bg-slate-50 text-slate-600', hand: 'bg-green-50 text-green-700'
};
const STATUS_COLORS: Record<string, string> = {
  sent: 'bg-blue-50 text-blue-700', received: 'bg-green-50 text-green-700',
  returned: 'bg-amber-50 text-amber-700', pending: 'bg-slate-50 text-slate-600'
};
const STATUS_LABELS: Record<string, string> = {
  sent: 'Отправлен', received: 'Получен', returned: 'Возвращён', pending: 'Ожидает'
};
const FILE_TYPE_COLORS: Record<string, string> = {
  pdf: 'bg-red-50 text-red-700',
  dwg: 'bg-orange-50 text-orange-700',
  docx: 'bg-blue-50 text-blue-700',
  xlsx: 'bg-green-50 text-green-700',
  zip: 'bg-purple-50 text-purple-700',
  jpg: 'bg-pink-50 text-pink-700',
};

// Group transfer records by document for version chain view
function getVersionChain(docId: string) {
  return TRANSFER_RECORDS
    .filter(r => r.documentId === docId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function TransferRowExpanded({ record }: { record: typeof TRANSFER_RECORDS[0] }) {
  const versionChain = getVersionChain(record.documentId);

  return (
    <tr>
      <td colSpan={10} className="px-0 pb-0">
        <div className="mx-4 mb-4 bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-x divide-slate-100">

            {/* Attachments panel */}
            <div className="p-4">
              <div className="text-xs font-medium text-slate-600 mb-3 flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                Вложения этой записи ({record.attachments.length})
              </div>
              {record.attachments.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-2">Нет прикреплённых файлов</div>
              ) : (
                <div className="space-y-1.5">
                  {record.attachments.map(att => (
                    <div
                      key={att.id}
                      className="flex items-center gap-3 p-2 bg-white rounded-lg border border-slate-100 group hover:border-slate-200 transition-colors"
                    >
                      <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-100 text-slate-600'}`}>
                        <span className="text-[10px] font-bold uppercase">{att.fileType}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-slate-700 truncate">{att.name}</div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                          {att.version && <span className="text-indigo-600 font-medium">v{att.version}</span>}
                          <span>{att.size}</span>
                          <span>· {att.uploadedAt}</span>
                          <span>· {att.uploadedBy}</span>
                        </div>
                        {att.comment && <div className="text-[10px] text-slate-500 mt-0.5 italic">{att.comment}</div>}
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 text-xs text-blue-600 hover:underline shrink-0 transition-opacity flex items-center gap-0.5">
                        <Download className="w-3 h-3" /> Скачать
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload new file */}
              <div className="mt-3">
                <div className="flex items-center gap-2 p-2.5 border-2 border-dashed border-slate-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer group">
                  <Upload className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-colors" />
                  <span className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors">Прикрепить файл к этой записи</span>
                </div>
              </div>
            </div>

            {/* Version chain for this document */}
            <div className="p-4">
              <div className="text-xs font-medium text-slate-600 mb-3 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Все передачи по документу ({versionChain.length})
              </div>
              <div className="space-y-1.5">
                {versionChain.map((r, i) => (
                  <div
                    key={r.id}
                    className={`flex items-start gap-3 p-2.5 rounded-lg border ${
                      r.id === record.id ? 'border-blue-200 bg-blue-50' :
                      r.type === 'return' ? 'border-amber-100 bg-amber-50/50' : 'border-slate-100 bg-white'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                      r.type === 'return' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {r.type === 'return' ? '←' : '→'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-700">{r.date}</span>
                        <span className="text-xs text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded">v{r.documentVersion}</span>
                        {r.id === record.id && (
                          <span className="text-[10px] text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">текущая</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {r.sender} → {r.recipient}
                      </div>
                      <div className="text-[10px] text-slate-400">{r.letterNumber}</div>
                      {r.attachments.length > 0 && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Paperclip className="w-2.5 h-2.5 text-slate-300" />
                          <span className="text-[10px] text-slate-400">{r.attachments.length} файл(ов)</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}

export default function TransferJournal() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransferType | 'all'>('all');
  const [showNew, setShowNew] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [newRecord, setNewRecord] = useState({
    type: 'transfer',
    method: 'electronic',
    documentId: '',
    sender: '',
    recipient: '',
    letterNumber: '',
    copies: '1',
    notes: '',
    attachments: [] as Array<{ name: string; fileType: string; size: string; comment: string }>,
  });

  const filtered = TRANSFER_RECORDS.filter(r => {
    const matchSearch = !search ||
      r.documentName.toLowerCase().includes(search.toLowerCase()) ||
      r.documentDesignation.toLowerCase().includes(search.toLowerCase()) ||
      r.letterNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.sender.toLowerCase().includes(search.toLowerCase()) ||
      r.recipient.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalAttachments = TRANSFER_RECORDS.reduce((acc, r) => acc + r.attachments.length, 0);

  const addFakeAttachment = () => {
    const fakeFile = { name: `Документ_v1.0.pdf`, fileType: 'pdf', size: '3.4 МБ', comment: '' };
    setNewRecord(p => ({ ...p, attachments: [...p.attachments, fakeFile] }));
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Журнал передачи / возврата</h1>
          <p className="text-slate-500 text-sm mt-0.5">Фиксация передачи документов с отслеживанием версий и вложений</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" /> Экспорт
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Зафиксировать передачу
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Всего записей', value: TRANSFER_RECORDS.length, color: 'text-slate-700' },
          { label: 'Передач', value: TRANSFER_RECORDS.filter(r => r.type === 'transfer').length, color: 'text-blue-600' },
          { label: 'Возвратов', value: TRANSFER_RECORDS.filter(r => r.type === 'return').length, color: 'text-amber-600' },
          { label: 'Файлов в журнале', value: totalAttachments, color: 'text-indigo-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
            <div className={`text-2xl font-semibold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск по документу, отправителю, получателю, номеру письма..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <div className="flex gap-1">
          {[
            { v: 'all', label: 'Все операции' },
            { v: 'transfer', label: 'Передача' },
            { v: 'return', label: 'Возврат' },
          ].map(f => (
            <button
              key={f.v}
              onClick={() => setTypeFilter(f.v as any)}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${typeFilter === f.v ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hint */}
      <div className="flex items-center gap-2 text-xs text-slate-400 px-1">
        <Paperclip className="w-3.5 h-3.5" />
        Нажмите на строку для просмотра вложений и цепочки версий документа
      </div>

      {/* Journal table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide w-8"></th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Тип</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Обозначение / Наименование</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Версия</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Отправитель</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Получатель</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Дата</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">№ Письма</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Способ</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Файлы / Статус</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-12 text-center text-slate-400">Записи не найдены</td>
                </tr>
              ) : filtered.map(r => {
                const isExpanded = expandedRow === r.id;
                return (
                  <React.Fragment key={r.id}>
                    <tr
                      className={`cursor-pointer transition-colors border-b border-slate-50 group ${isExpanded ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}
                      onClick={() => setExpandedRow(isExpanded ? null : r.id)}
                    >
                      <td className="px-4 py-3 text-center">
                        <div className={`w-5 h-5 rounded flex items-center justify-center mx-auto transition-colors ${isExpanded ? 'text-blue-600' : 'text-slate-300 group-hover:text-slate-400'}`}>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${r.type === 'transfer' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
                          {r.type === 'transfer'
                            ? <><ArrowRight className="w-3 h-3" /> Передача</>
                            : <><ArrowLeft className="w-3 h-3" /> Возврат</>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Link to={`/documents/${r.documentId}`} className="text-indigo-600 hover:underline text-xs font-mono block" onClick={e => e.stopPropagation()}>{r.documentDesignation}</Link>
                        <div className="text-xs text-slate-500 truncate max-w-[180px]">{r.documentName}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">v{r.documentVersion}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.sender}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.recipient}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.date}</td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{r.letterNumber}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${METHOD_COLORS[r.method]}`}>{METHOD_LABELS[r.method]}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status]}`}>{STATUS_LABELS[r.status]}</span>
                          {r.attachments.length > 0 && (
                            <span className="flex items-center gap-0.5 text-xs text-slate-400">
                              <Paperclip className="w-3 h-3" />{r.attachments.length}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isExpanded && <TransferRowExpanded record={r} />}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-400">
          Показано {filtered.length} из {TRANSFER_RECORDS.length} записей
        </div>
      </div>

      {/* New record modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-800">Фиксация передачи / возврата</h3>
              <button onClick={() => setShowNew(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Type selector */}
              <div className="flex gap-3">
                <label className={`flex-1 flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-colors ${newRecord.type === 'transfer' ? 'border-blue-500 bg-blue-50' : 'border-slate-100'}`}>
                  <input type="radio" checked={newRecord.type === 'transfer'} onChange={() => setNewRecord(p => ({...p, type: 'transfer'}))} />
                  <div>
                    <ArrowRight className="w-4 h-4 text-blue-600 mb-0.5" />
                    <div className="text-sm font-medium">Передача</div>
                  </div>
                </label>
                <label className={`flex-1 flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-colors ${newRecord.type === 'return' ? 'border-amber-500 bg-amber-50' : 'border-slate-100'}`}>
                  <input type="radio" checked={newRecord.type === 'return'} onChange={() => setNewRecord(p => ({...p, type: 'return'}))} />
                  <div>
                    <ArrowLeft className="w-4 h-4 text-amber-600 mb-0.5" />
                    <div className="text-sm font-medium">Возврат</div>
                  </div>
                </label>
              </div>

              {/* Document */}
              <div>
                <label className="block text-sm text-slate-600 mb-1">Документ</label>
                <select
                  value={newRecord.documentId}
                  onChange={e => setNewRecord(p => ({...p, documentId: e.target.value}))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                >
                  <option value="">— Выберите документ —</option>
                  {DOCUMENTS.map(d => (
                    <option key={d.id} value={d.id}>{d.uniqueDesignation} — {d.name}</option>
                  ))}
                </select>
              </div>

              {/* Fields */}
              {[
                { label: 'Отправитель', field: 'sender', placeholder: 'ФИО или организация' },
                { label: 'Получатель', field: 'recipient', placeholder: 'ФИО или организация' },
                { label: 'Номер письма', field: 'letterNumber', placeholder: 'ИСХ-2026-XXXX' },
              ].map(f => (
                <div key={f.field}>
                  <label className="block text-sm text-slate-600 mb-1">{f.label}</label>
                  <input
                    type="text"
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none"
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Способ передачи</label>
                  <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none">
                    <option value="electronic">Электронно</option>
                    <option value="courier">Курьер</option>
                    <option value="email">Email</option>
                    <option value="hand">Лично</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Версия документа</label>
                  <input type="text" defaultValue="1.0" placeholder="1.0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">Примечание</label>
                <input type="text" placeholder="Дополнительные сведения..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none" />
              </div>

              {/* Attachments section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-slate-600 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4" /> Вложения (файлы версии)
                  </label>
                  <button
                    onClick={addFakeAttachment}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                  >
                    <Upload className="w-3 h-3" /> Прикрепить файл
                  </button>
                </div>

                {newRecord.attachments.length === 0 ? (
                  <div
                    className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-xl hover:border-blue-300 transition-colors cursor-pointer"
                    onClick={addFakeAttachment}
                  >
                    <Upload className="w-5 h-5 text-slate-300" />
                    <span className="text-sm text-slate-400">Перетащите файл или нажмите для загрузки</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {newRecord.attachments.map((att, i) => (
                      <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-50 text-slate-600'}`}>
                        <Paperclip className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-xs flex-1">{att.name}</span>
                        <span className="text-xs opacity-60">{att.size}</span>
                        <input
                          type="text"
                          placeholder="Версия (напр. 2.0)"
                          className="w-20 px-1.5 py-0.5 border border-current/20 rounded text-xs bg-white/60 focus:outline-none"
                        />
                        <button
                          onClick={() => setNewRecord(p => ({...p, attachments: p.attachments.filter((_, j) => j !== i)}))}
                          className="hover:opacity-70 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addFakeAttachment}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:underline mt-1"
                    >
                      <Plus className="w-3 h-3" /> Ещё один файл
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">Отмена</button>
              <button onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Сохранить запись</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
