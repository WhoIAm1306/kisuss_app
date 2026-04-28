import React, { useState } from 'react';
import { Users, Settings, Database, Shield, Bell, Plus, Edit, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { USERS, ROLE_LABELS, Role } from '../data/mockData';

const SECTIONS = [
  { id: 'users', label: 'Пользователи', icon: Users },
  { id: 'roles', label: 'Роли и права', icon: Shield },
  { id: 'refs', label: 'Справочники', icon: Database },
  { id: 'settings', label: 'Настройки', icon: Settings },
  { id: 'notifications', label: 'Уведомления', icon: Bell },
];

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  executor: ['Создание документов', 'Редактирование своих документов', 'Запуск маршрутов', 'Просмотр реестра'],
  approver: ['Согласование документов', 'Возврат на доработку', 'Просмотр маршрутов', 'Просмотр реестра'],
  controller: ['Журнал передачи', 'Фиксация передачи/возврата', 'Просмотр реестра', 'Просмотр документов'],
  manager: ['Просмотр всего', 'Отчёты', 'Просмотр статистики', 'Экспорт данных'],
  admin: ['Полный доступ', 'Управление пользователями', 'Настройка системы', 'Управление справочниками'],
};

const ROLE_COLORS: Record<Role, string> = {
  executor: 'bg-blue-50 text-blue-700',
  approver: 'bg-green-50 text-green-700',
  controller: 'bg-amber-50 text-amber-700',
  manager: 'bg-indigo-50 text-indigo-700',
  admin: 'bg-slate-100 text-slate-600',
};

export default function Admin() {
  const [activeSection, setActiveSection] = useState('users');
  const [showNewUser, setShowNewUser] = useState(false);

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-slate-800">Администрирование</h1>
        <p className="text-slate-500 text-sm mt-0.5">Управление пользователями, справочниками и настройками системы</p>
      </div>

      <div className="flex gap-5">
        {/* Sidebar */}
        <div className="w-56 shrink-0 bg-white rounded-xl border border-slate-100 shadow-sm p-2 h-fit">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${activeSection === s.id ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <s.icon className="w-4 h-4" />
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          {/* Users */}
          {activeSection === 'users' && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h3 className="text-slate-700">Пользователи системы</h3>
                <button
                  onClick={() => setShowNewUser(true)}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> Добавить
                </button>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Пользователь</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Отдел</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Роль</th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Статус</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {USERS.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-xs font-medium text-blue-700">{u.name[0]}</span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-700">{u.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">{u.email}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{u.department}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[u.role]}`}>
                          {ROLE_LABELS[u.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button className="p-1.5 text-slate-300 hover:text-blue-500 rounded transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                          <button className="p-1.5 text-slate-300 hover:text-red-500 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Roles */}
          {activeSection === 'roles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(ROLE_LABELS) as Role[]).map(role => (
                <div key={role} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-slate-700">{ROLE_LABELS[role]}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${ROLE_COLORS[role]}`}>{role}</span>
                  </div>
                  <div className="space-y-1.5">
                    {ROLE_PERMISSIONS[role].map(perm => (
                      <div key={perm} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        {perm}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* References */}
          {activeSection === 'refs' && (
            <div className="space-y-4">
              {[
                { title: 'Государственные контракты', count: 4, desc: 'Справочник ГК, заказчики, подрядчики' },
                { title: 'Типы ГОСТ-документов', count: 12, desc: 'Классификатор типов, коды ГОСТ' },
                { title: 'Пользователи и отделы', count: 7, desc: 'Организационная структура' },
                { title: 'Статусы документов', count: 7, desc: 'Жизненный цикл документа' },
                { title: 'Форматы документов', count: 5, desc: 'А0–А4 и специальные форматы' },
                { title: 'Грифы документов', count: 3, desc: 'Открытый, ДСП, Конфиденциально' },
              ].map(ref => (
                <div key={ref.title} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 text-slate-400" />
                    <div>
                      <div className="text-sm font-medium text-slate-700">{ref.title}</div>
                      <div className="text-xs text-slate-400">{ref.desc}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-500">{ref.count} записей</span>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50">
                      <Edit className="w-3 h-3" /> Редактировать
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Settings */}
          {activeSection === 'settings' && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-5">
              <h3 className="text-slate-700">Настройки системы</h3>
              {[
                { label: 'Название системы', value: 'ДОК-МЕНЕДЖЕР', type: 'text' },
                { label: 'Организация', value: 'ООО "ПроектСтрой"', type: 'text' },
                { label: 'Срок хранения черновиков (дней)', value: '90', type: 'number' },
                { label: 'Макс. срок согласования (дней)', value: '10', type: 'number' },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-4">
                  <label className="w-64 text-sm text-slate-600 shrink-0">{s.label}</label>
                  <input
                    type={s.type}
                    defaultValue={s.value}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
              ))}
              <div className="flex items-center gap-4">
                <label className="w-64 text-sm text-slate-600 shrink-0">Уведомления при просрочке</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-10 h-5 bg-slate-200 peer-checked:bg-blue-600 rounded-full transition-colors">
                    <div className="w-4 h-4 bg-white rounded-full m-0.5 transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">Сохранить настройки</button>
              </div>
            </div>
          )}

          {/* Notifications settings */}
          {activeSection === 'notifications' && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-4">
              <h3 className="text-slate-700">Настройки уведомлений</h3>
              {[
                { label: 'Уведомлять о начале согласования', checked: true },
                { label: 'Уведомлять о завершении согласования', checked: true },
                { label: 'Уведомлять о возврате на доработку', checked: true },
                { label: 'Уведомлять о просрочке сроков', checked: true },
                { label: 'Email-уведомления', checked: false },
                { label: 'Сводный отчёт (раз в неделю)', checked: false },
              ].map(n => (
                <div key={n.label} className="flex items-center justify-between py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-700">{n.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={n.checked} className="sr-only peer" />
                    <div className="w-10 h-5 bg-slate-200 peer-checked:bg-blue-600 rounded-full transition-colors relative">
                      <div className={`absolute w-4 h-4 bg-white rounded-full m-0.5 transition-transform ${n.checked ? 'translate-x-5' : ''}`} />
                    </div>
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New user modal */}
      {showNewUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-slate-800 mb-4">Новый пользователь</h3>
            <div className="space-y-3">
              {[
                { label: 'ФИО', placeholder: 'Фамилия Имя Отчество' },
                { label: 'Email', placeholder: 'email@org.ru', type: 'email' },
                { label: 'Отдел', placeholder: 'Название отдела' },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-sm text-slate-600 mb-1">{f.label}</label>
                  <input type={f.type || 'text'} placeholder={f.placeholder}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none" />
                </div>
              ))}
              <div>
                <label className="block text-sm text-slate-600 mb-1">Роль</label>
                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none">
                  {(Object.keys(ROLE_LABELS) as Role[]).map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowNewUser(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">Отмена</button>
              <button onClick={() => setShowNewUser(false)} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}