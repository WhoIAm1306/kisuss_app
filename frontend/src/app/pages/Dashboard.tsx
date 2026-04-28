import React from 'react';
import { Link } from 'react-router';
import {
  FolderKanban, FileText, AlertTriangle, Clock, CheckCircle2,
  TrendingUp, ChevronRight, ArrowRight, AlertCircle, Calendar
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CONTRACTS, DOCUMENTS, NOTIFICATIONS, STATUS_LABELS, DocumentStatus } from '../data/mockData';
import { DocumentStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/mockData';

const STATUS_PIE_COLORS: Record<string, string> = {
  draft: '#94a3b8', in_review: '#3b82f6', approved: '#22c55e',
  revision: '#f59e0b', released: '#6366f1', cancelled: '#ef4444', blocked: '#f87171',
};

export default function Dashboard() {
  const { currentUser } = useApp();

  const totalDocs = DOCUMENTS.length;
  const releasedDocs = DOCUMENTS.filter(d => d.status === 'released').length;
  const inReviewDocs = DOCUMENTS.filter(d => d.status === 'in_review').length;
  const revisionDocs = DOCUMENTS.filter(d => d.status === 'revision').length;
  const overdueDocs = CONTRACTS.reduce((sum, c) => sum + c.overdueDocuments, 0);
  const activeContracts = CONTRACTS.filter(c => c.status === 'active').length;

  const statusData = Object.keys(STATUS_LABELS).map(s => ({
    name: STATUS_LABELS[s as DocumentStatus],
    value: DOCUMENTS.filter(d => d.status === s).length,
    fill: STATUS_PIE_COLORS[s],
  })).filter(d => d.value > 0);

  const contractProgress = CONTRACTS.filter(c => c.totalDocuments > 0).map(c => ({
    name: c.code,
    Выпущено: c.readyDocuments,
    Всего: c.totalDocuments - c.readyDocuments,
    overdue: c.overdueDocuments,
  }));

  const recentDocs = [...DOCUMENTS].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const unreadNotifs = NOTIFICATIONS.filter(n => !n.read).slice(0, 4);

  const statCards = [
    { label: 'Активных ГК', value: activeContracts, icon: FolderKanban, color: 'bg-blue-50 text-blue-600', border: 'border-blue-100' },
    { label: 'Документов в реестре', value: totalDocs, icon: FileText, color: 'bg-indigo-50 text-indigo-600', border: 'border-indigo-100' },
    { label: 'На согласовании', value: inReviewDocs, icon: Clock, color: 'bg-amber-50 text-amber-600', border: 'border-amber-100' },
    { label: 'Выпущено документов', value: releasedDocs, icon: CheckCircle2, color: 'bg-green-50 text-green-600', border: 'border-green-100' },
    { label: 'На доработке', value: revisionDocs, icon: AlertTriangle, color: 'bg-orange-50 text-orange-600', border: 'border-orange-100' },
    { label: 'Просрочено', value: overdueDocs, icon: AlertCircle, color: 'bg-red-50 text-red-600', border: 'border-red-100' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Дашборд</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Добрый день, {currentUser?.name?.split(' ')[0]}! Роль: <span className="font-medium text-blue-600">{currentUser ? ROLE_LABELS[currentUser.role] : ''}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar className="w-4 h-4" />
          <span>28 апреля 2026</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-xl p-4 border ${border} shadow-sm`}>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-semibold text-slate-800">{value}</div>
            <div className="text-xs text-slate-500 mt-0.5 leading-tight">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status distribution */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <h3 className="text-slate-700 mb-4">Распределение по статусам</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 flex-1">
              {statusData.map(item => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.fill }} />
                    <span className="text-xs text-slate-600 truncate">{item.name}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-700">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contract progress */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <h3 className="text-slate-700 mb-4">Прогресс по ГК</h3>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={contractProgress} layout="vertical" barSize={16}>
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v, n) => [v, n === 'Выпущено' ? 'Выпущено' : 'Осталось']} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Выпущено" fill="#6366f1" radius={[0, 3, 3, 0]} />
              <Bar dataKey="Всего" fill="#e2e8f0" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent documents */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-slate-700">Последние документы</h3>
            <Link to="/documents" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Все документы <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentDocs.map(doc => (
              <Link key={doc.id} to={`/documents/${doc.id}`}
                className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors group"
              >
                <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-xs font-semibold text-slate-500">{doc.documentTypeCode}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-700 truncate group-hover:text-blue-600">{doc.name}</div>
                  <div className="text-xs text-slate-400">{doc.uniqueDesignation} · v{doc.version}</div>
                </div>
                <DocumentStatusBadge status={doc.status} size="sm" />
              </Link>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-slate-700">Уведомления</h3>
            <Link to="/notifications" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Все <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {unreadNotifs.map(n => (
              <div key={n.id} className={`px-5 py-3 flex items-start gap-3 ${!n.read ? 'bg-blue-50/40' : ''}`}>
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  n.type === 'overdue' ? 'bg-red-500' :
                  n.type === 'alert' ? 'bg-amber-500' :
                  n.type === 'task' ? 'bg-blue-500' : 'bg-slate-300'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700 truncate">{n.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message}</div>
                </div>
                {!n.read && <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 shrink-0"></span>}
              </div>
            ))}
          </div>
          {unreadNotifs.length === 0 && (
            <div className="p-6 text-center text-slate-400 text-sm">Нет новых уведомлений</div>
          )}
        </div>
      </div>

      {/* GC overview table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-slate-700">Срез готовности по ГК</h3>
          <Link to="/contracts" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
            Справочник ГК <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">ГК</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Наименование</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Всего</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Выпущено</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Просрочено</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Прогресс</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {CONTRACTS.map(c => {
                const pct = c.totalDocuments > 0 ? Math.round((c.readyDocuments / c.totalDocuments) * 100) : 0;
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/contracts/${c.id}`} className="text-blue-600 hover:underline font-medium text-xs">{c.code}</Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700 max-w-xs truncate text-xs">{c.name}</td>
                    <td className="px-4 py-3 text-center text-slate-600 text-xs">{c.totalDocuments}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-indigo-600 font-medium text-xs">{c.readyDocuments}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.overdueDocuments > 0
                        ? <span className="text-red-600 font-medium text-xs">{c.overdueDocuments}</span>
                        : <span className="text-slate-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-500 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
