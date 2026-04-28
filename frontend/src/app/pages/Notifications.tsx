import React, { useState } from 'react';
import { Link } from 'react-router';
import { Bell, AlertCircle, AlertTriangle, Info, CheckSquare, ChevronRight, Check, Trash2 } from 'lucide-react';
import { NOTIFICATIONS, Notification } from '../data/mockData';

const TYPE_CONFIG = {
  overdue: { icon: AlertCircle, color: 'text-red-500 bg-red-50', border: 'border-red-100', badge: 'bg-red-100 text-red-700' },
  alert: { icon: AlertTriangle, color: 'text-amber-500 bg-amber-50', border: 'border-amber-100', badge: 'bg-amber-100 text-amber-700' },
  task: { icon: CheckSquare, color: 'text-blue-500 bg-blue-50', border: 'border-blue-100', badge: 'bg-blue-100 text-blue-700' },
  info: { icon: Info, color: 'text-slate-400 bg-slate-50', border: 'border-slate-100', badge: 'bg-slate-100 text-slate-600' },
};

const TYPE_LABELS = { overdue: 'Просрочка', alert: 'Замечание', task: 'Задание', info: 'Информация' };
const PRIORITY_COLORS = { high: 'bg-red-400', medium: 'bg-amber-400', low: 'bg-slate-300' };

export default function Notifications() {
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread' | 'overdue' | 'task'>('all');

  const filtered = notifs.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'overdue') return n.type === 'overdue';
    if (filter === 'task') return n.type === 'task';
    return true;
  });

  const markRead = (id: string) =>
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const markAllRead = () =>
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));

  const removeNotif = (id: string) =>
    setNotifs(prev => prev.filter(n => n.id !== id));

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="p-6 space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Уведомления и задачи</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {unreadCount > 0 ? `${unreadCount} непрочитанных уведомлений` : 'Все уведомления прочитаны'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 px-3 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
            <Check className="w-4 h-4" /> Прочитать все
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {[
          { v: 'all', label: `Все (${notifs.length})` },
          { v: 'unread', label: `Непрочитанные (${unreadCount})` },
          { v: 'overdue', label: 'Просрочки' },
          { v: 'task', label: 'Задания' },
        ].map(f => (
          <button
            key={f.v}
            onClick={() => setFilter(f.v as any)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${filter === f.v ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
            <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400">Нет уведомлений</p>
          </div>
        ) : filtered.map(n => {
          const conf = TYPE_CONFIG[n.type];
          const Icon = conf.icon;
          return (
            <div
              key={n.id}
              className={`bg-white rounded-xl border shadow-sm p-4 flex items-start gap-3 transition-colors ${!n.read ? conf.border : 'border-slate-100'} ${!n.read ? 'bg-white' : 'bg-slate-50/50'}`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${conf.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${conf.badge}`}>{TYPE_LABELS[n.type]}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${PRIORITY_COLORS[n.priority]}`} title={`Приоритет: ${n.priority}`} />
                    {!n.read && <span className="w-2 h-2 bg-blue-500 rounded-full" title="Непрочитано" />}
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{new Date(n.createdAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="text-sm font-medium text-slate-700 mt-1">{n.title}</div>
                <div className="text-sm text-slate-500 mt-0.5">{n.message}</div>
                <div className="flex items-center gap-3 mt-2">
                  {n.documentId && (
                    <Link
                      to={`/documents/${n.documentId}`}
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      Открыть документ <ChevronRight className="w-3 h-3" />
                    </Link>
                  )}
                  {!n.read && (
                    <button onClick={() => markRead(n.id)} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Прочитать
                    </button>
                  )}
                  <button onClick={() => removeNotif(n.id)} className="text-xs text-slate-300 hover:text-red-500 flex items-center gap-1 ml-auto">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
