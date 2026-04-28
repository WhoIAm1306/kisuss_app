import React, { useState } from 'react';
import { Link } from 'react-router';
import { Search, Plus, FolderOpen, ChevronRight, Calendar, User, AlertCircle } from 'lucide-react';
import { CONTRACTS, ContractStatus, CONTRACT_STATUS_LABELS } from '../data/mockData';
import { ContractStatusBadge } from '../components/StatusBadge';

const STATUS_FILTERS: Array<{ value: ContractStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'draft', label: 'Черновик' },
  { value: 'completed', label: 'Завершённые' },
  { value: 'suspended', label: 'Приостановленные' },
];

export default function Contracts() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'all'>('all');
  const [showNew, setShowNew] = useState(false);

  const filtered = CONTRACTS.filter(c => {
    const matchSearch = !search || c.code.toLowerCase().includes(search.toLowerCase()) || c.name.toLowerCase().includes(search.toLowerCase()) || c.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Справочник ГК</h1>
          <p className="text-slate-500 text-sm mt-0.5">Государственные контракты и их структура</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Добавить ГК
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по коду, наименованию, заказчику..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>
          <div className="flex gap-1">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-2 rounded-lg text-sm transition-colors ${statusFilter === f.value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contracts list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 p-12 text-center">
            <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400">Государственные контракты не найдены</p>
          </div>
        ) : filtered.map(c => {
          const pct = c.totalDocuments > 0 ? Math.round((c.readyDocuments / c.totalDocuments) * 100) : 0;
          return (
            <Link
              key={c.id}
              to={`/contracts/${c.id}`}
              className="block bg-white rounded-xl border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all p-5 group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                    <FolderOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className="text-base font-semibold text-blue-700 group-hover:text-blue-800">{c.code}</span>
                      <ContractStatusBadge status={c.status} />
                      {c.overdueDocuments > 0 && (
                        <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" /> {c.overdueDocuments} просрочено
                        </span>
                      )}
                    </div>
                    <div className="text-slate-700 mb-2 truncate">{c.name}</div>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                      <span><span className="text-slate-400">Заказчик:</span> {c.customer}</span>
                      <span><span className="text-slate-400">Подрядчик:</span> {c.contractor}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{c.startDate} — {c.endDate}</span>
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{c.manager}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-center">
                    <div className="text-xl font-semibold text-slate-700">{c.totalDocuments}</div>
                    <div className="text-xs text-slate-400">Документов</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-semibold text-indigo-600">{c.readyDocuments}</div>
                    <div className="text-xs text-slate-400">Выпущено</div>
                  </div>
                  <div className="w-24">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-500">Готовность</span>
                      <span className="text-xs font-medium text-slate-600">{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition-colors" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* New contract modal stub */}
      {showNew && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="mb-4 text-slate-800">Новый государственный контракт</h2>
            <div className="space-y-3">
              {[
                { label: 'Код ГК', placeholder: 'ГК-2026-XXXX' },
                { label: 'Наименование', placeholder: 'Введите наименование ГК' },
                { label: 'Заказчик', placeholder: 'Наименование заказчика' },
                { label: 'Дата начала', placeholder: 'ГГГГ-ММ-ДД', type: 'date' },
                { label: 'Дата окончания', placeholder: 'ГГГГ-ММ-ДД', type: 'date' },
              ].map(field => (
                <div key={field.label}>
                  <label className="block text-sm text-slate-600 mb-1">{field.label}</label>
                  <input type={field.type || 'text'} placeholder={field.placeholder}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">Отмена</button>
              <button onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Создать ГК</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
