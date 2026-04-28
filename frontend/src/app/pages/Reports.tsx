import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, AreaChart, Area
} from 'recharts';
import { Download, BarChart2, Calendar, Filter, TrendingUp, AlertCircle } from 'lucide-react';
import { CONTRACTS, DOCUMENTS, DocumentStatus, STATUS_LABELS } from '../data/mockData';
import { DocumentStatusBadge } from '../components/StatusBadge';

const STATUS_COLORS_MAP: Record<DocumentStatus, string> = {
  draft: '#94a3b8', in_review: '#3b82f6', approved: '#22c55e',
  revision: '#f59e0b', released: '#6366f1', cancelled: '#ef4444', blocked: '#f87171',
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'overview' | 'contracts' | 'timeline' | 'od_matrix'>('overview');

  // Status distribution
  const statusData = (Object.keys(STATUS_LABELS) as DocumentStatus[]).map(s => ({
    name: STATUS_LABELS[s],
    value: DOCUMENTS.filter(d => d.status === s).length,
    fill: STATUS_COLORS_MAP[s],
  })).filter(d => d.value > 0);

  // Per-contract stats
  const contractData = CONTRACTS.map(c => ({
    name: c.code,
    fullName: c.name,
    Выпущено: c.readyDocuments,
    Всего: c.totalDocuments,
    Просрочено: c.overdueDocuments,
  }));

  // Trend (mock monthly data)
  const trendData = [
    { month: 'Янв', выпущено: 3, согласовано: 5, доработка: 2 },
    { month: 'Фев', выпущено: 7, согласовано: 4, доработка: 3 },
    { month: 'Мар', выпущено: 5, согласовано: 8, доработка: 1 },
    { month: 'Апр', выпущено: 10, согласовано: 6, доработка: 4 },
    { month: 'Май', выпущено: 8, согласовано: 9, доработка: 2 },
    { month: 'Июн', выпущено: 12, согласовано: 11, доработка: 3 },
    { month: 'Июл', выпущено: 9, согласовано: 7, доработка: 1 },
  ];

  // ОД matrix coverage
  const odFields = [
    { field: '№ (порядковый)', covered: DOCUMENTS.length, total: DOCUMENTS.length },
    { field: 'Уникальное обозначение', covered: DOCUMENTS.filter(d => d.uniqueDesignation).length, total: DOCUMENTS.length },
    { field: 'Наименование', covered: DOCUMENTS.filter(d => d.name).length, total: DOCUMENTS.length },
    { field: 'Исполнитель', covered: DOCUMENTS.filter(d => d.executor).length, total: DOCUMENTS.length },
    { field: 'Статус', covered: DOCUMENTS.filter(d => d.status).length, total: DOCUMENTS.length },
    { field: 'Дата сведений (info_date_1)', covered: DOCUMENTS.filter(d => d.infoDate1).length, total: DOCUMENTS.length },
    { field: 'Дата передачи РП', covered: DOCUMENTS.filter(d => d.rpDeliveryDate1).length, total: DOCUMENTS.length },
    { field: 'Дата передачи пакета', covered: DOCUMENTS.filter(d => d.packageLetterTransferDate).length, total: DOCUMENTS.length },
    { field: 'Доработать', covered: DOCUMENTS.length, total: DOCUMENTS.length },
    { field: 'Примечание', covered: DOCUMENTS.filter(d => d.notes).length, total: DOCUMENTS.length },
    { field: 'ГОСТ-стандарт', covered: DOCUMENTS.filter(d => d.gostCode).length, total: DOCUMENTS.length },
    { field: 'Количество листов', covered: DOCUMENTS.filter(d => d.sheets > 0).length, total: DOCUMENTS.length },
    { field: 'Гриф', covered: DOCUMENTS.filter(d => d.classification).length, total: DOCUMENTS.length },
  ];

  const KPICard = ({ label, value, sub, color }: { label: string; value: string | number; sub: string; color: string }) => (
    <div className={`rounded-xl border p-4 ${color}`}>
      <div className="text-3xl font-semibold text-slate-800">{value}</div>
      <div className="text-sm font-medium text-slate-700 mt-0.5">{label}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </div>
  );

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Отчёты и аналитика</h1>
          <p className="text-slate-500 text-sm mt-0.5">Срезы готовности, динамика, покрытие ОД</p>
        </div>
        <div className="flex gap-2">
          <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none">
            <option>Все ГК</option>
            {CONTRACTS.map(c => <option key={c.id}>{c.code}</option>)}
          </select>
          <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" /> Экспорт
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {[
          { v: 'overview', label: 'Обзор' },
          { v: 'contracts', label: 'По ГК' },
          { v: 'timeline', label: 'Динамика' },
          { v: 'od_matrix', label: 'Покрытие ОД' },
        ].map(t => (
          <button
            key={t.v}
            onClick={() => setActiveTab(t.v as any)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === t.v ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard label="Всего документов" value={DOCUMENTS.length} sub="в реестре" color="bg-white border-slate-100" />
            <KPICard label="Выпущено" value={DOCUMENTS.filter(d => d.status === 'released').length} sub="готовых документов" color="bg-indigo-50 border-indigo-100" />
            <KPICard label="На согласовании" value={DOCUMENTS.filter(d => d.status === 'in_review').length} sub="ожидают решения" color="bg-blue-50 border-blue-100" />
            <KPICard label="На доработке" value={DOCUMENTS.filter(d => d.status === 'revision').length} sub="требуют исправлений" color="bg-amber-50 border-amber-100" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-slate-700 mb-4">Распределение по статусам</h3>
              <div className="flex gap-4 items-center">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} dataKey="value" paddingAngle={2}>
                      {statusData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-1.5 flex-1">
                  {statusData.map(item => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.fill }} />
                        <span className="text-xs text-slate-600">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(item.value / DOCUMENTS.length) * 100}%`, background: item.fill }} />
                        </div>
                        <span className="text-xs font-medium text-slate-700 w-5 text-right">{item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-slate-700 mb-4">Готовность по ГК</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={contractData} barSize={16} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Выпущено" fill="#6366f1" radius={[0, 3, 3, 0]} />
                  <Bar dataKey="Всего" fill="#e2e8f0" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* По ГК */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          {CONTRACTS.map(c => {
            const pct = c.totalDocuments > 0 ? Math.round((c.readyDocuments / c.totalDocuments) * 100) : 0;
            const cDocs = DOCUMENTS.filter(d => d.contractId === c.id);
            return (
              <div key={c.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-blue-700">{c.code}</span>
                      {c.overdueDocuments > 0 && (
                        <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" /> {c.overdueDocuments} просрочено
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-600 mt-0.5">{c.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-indigo-600">{pct}%</div>
                    <div className="text-xs text-slate-400">готовность</div>
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex gap-4 flex-wrap">
                  {(Object.keys(STATUS_LABELS) as DocumentStatus[]).map(s => {
                    const count = cDocs.filter(d => d.status === s).length;
                    if (!count) return null;
                    return (
                      <div key={s} className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS_MAP[s] }} />
                        <span className="text-xs text-slate-600">{STATUS_LABELS[s]}: {count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Динамика */}
      {activeTab === 'timeline' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-slate-700 mb-5">Динамика выпуска документов по месяцам</h3>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="выпущено" name="Выпущено" stackId="1" stroke="#6366f1" fill="#eef2ff" />
              <Area type="monotone" dataKey="согласовано" name="Согласовано" stackId="2" stroke="#22c55e" fill="#f0fdf4" />
              <Area type="monotone" dataKey="доработка" name="На доработке" stackId="3" stroke="#f59e0b" fill="#fffbeb" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Покрытие ОД */}
      {activeTab === 'od_matrix' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-slate-700">Матрица: Колонка ОД → Заполненность</h3>
            <p className="text-sm text-slate-500 mt-0.5">Покрытие обязательных атрибутов ОД в реестре документов</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Колонка ОД</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Элемент интерфейса</th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Заполнено</th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Всего</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide w-40">Покрытие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {odFields.map(f => {
                  const pct = Math.round((f.covered / f.total) * 100);
                  return (
                    <tr key={f.field} className="hover:bg-slate-50">
                      <td className="px-5 py-3 text-sm text-slate-700 font-medium">{f.field}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {f.field.includes('Дата') ? 'Поле даты в карточке/реестре' :
                         f.field.includes('Статус') ? 'Цветовой бейдж статуса' :
                         f.field.includes('Доработать') ? 'Флаг / индикатор замечания' :
                         'Текстовое поле ввода'}
                      </td>
                      <td className="px-4 py-3 text-center text-sm font-medium text-slate-700">{f.covered}</td>
                      <td className="px-4 py-3 text-center text-sm text-slate-500">{f.total}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct === 100 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium w-8 text-right ${pct === 100 ? 'text-green-600' : pct >= 60 ? 'text-amber-600' : 'text-red-500'}`}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
