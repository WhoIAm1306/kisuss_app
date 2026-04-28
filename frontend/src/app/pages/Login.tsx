import React from 'react';
import { useNavigate } from 'react-router';
import { FileText, User, CheckSquare, Eye, BarChart2, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { USERS, Role, ROLE_LABELS } from '../data/mockData';

const ROLE_CONFIG: Record<Role, { icon: React.ReactNode; color: string; border: string; desc: string }> = {
  executor: {
    icon: <User className="w-6 h-6" />,
    color: 'text-blue-600 bg-blue-50',
    border: 'border-blue-200 hover:border-blue-400',
    desc: 'Создание и редактирование документов, заполнение атрибутов ОД, запуск маршрутов'
  },
  approver: {
    icon: <CheckSquare className="w-6 h-6" />,
    color: 'text-green-600 bg-green-50',
    border: 'border-green-200 hover:border-green-400',
    desc: 'Согласование и возврат документов, добавление замечаний к версиям'
  },
  controller: {
    icon: <Eye className="w-6 h-6" />,
    color: 'text-amber-600 bg-amber-50',
    border: 'border-amber-200 hover:border-amber-400',
    desc: 'Фиксация передачи и возврата экземпляров, ведение журнала передачи'
  },
  manager: {
    icon: <BarChart2 className="w-6 h-6" />,
    color: 'text-indigo-600 bg-indigo-50',
    border: 'border-indigo-200 hover:border-indigo-400',
    desc: 'Мониторинг готовности документов по ГК, просмотр аналитики и отчётов'
  },
  admin: {
    icon: <Settings className="w-6 h-6" />,
    color: 'text-slate-600 bg-slate-50',
    border: 'border-slate-200 hover:border-slate-400',
    desc: 'Управление пользователями, справочниками, настройка системы'
  },
};

const ROLE_USERS: Record<Role, typeof USERS[0]> = {
  executor: USERS[0],
  approver: USERS[2],
  controller: USERS[4],
  manager: USERS[5],
  admin: USERS[6],
};

export default function Login() {
  const navigate = useNavigate();
  const { loginAsRole, setCurrentUser, authLoading, dataLoading } = useApp();
  const [error, setError] = React.useState<string | null>(null);

  const handleSelect = async (role: Role) => {
    setError(null);
    try {
      await loginAsRole(role);
      navigate('/');
    } catch {
      // Fallback for local development: allow entering the prototype
      // even when API is temporarily unavailable in browser environment.
      setCurrentUser(ROLE_USERS[role]);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F2744] via-[#1a3a6b] to-[#0F2744] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-2xl mb-5 shadow-lg">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl text-white mb-2">ДОК-МЕНЕДЖЕР</h1>
          <p className="text-blue-300 text-lg">Система управления ГОСТ-документами государственных контрактов</p>
          <div className="mt-3 inline-flex items-center gap-2 bg-white/10 text-blue-200 text-sm px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            Прототип v1.0 — выберите роль для входа
          </div>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {(Object.keys(ROLE_CONFIG) as Role[]).map(role => {
            const { icon, color, border, desc } = ROLE_CONFIG[role];
            const user = ROLE_USERS[role];
            return (
              <button
                key={role}
                onClick={() => void handleSelect(role)}
                disabled={authLoading}
                className={`bg-white rounded-xl p-5 text-left border-2 ${border} transition-all hover:shadow-lg hover:-translate-y-0.5 cursor-pointer`}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                  {icon}
                </div>
                <div className="font-semibold text-slate-800 mb-1">{ROLE_LABELS[role]}</div>
                <div className="text-xs text-slate-500 mb-3 leading-relaxed">{desc}</div>
                <div className="text-xs text-slate-400 border-t border-slate-100 pt-2">
                  <span className="font-medium text-slate-600">{user.name.split(' ')[0]} {user.name.split(' ')[1]?.[0]}. {user.name.split(' ')[2]?.[0]}.</span>
                  <br />{user.department}
                </div>
              </button>
            );
          })}
        </div>

        {/* Info */}
        <div className="bg-white/10 rounded-xl p-4 text-center">
          <p className="text-blue-200 text-sm">
            Это интерактивный прототип для пользовательского тестирования.
            Данные демонстрационные, выбор роли определяет доступные функции.
          </p>
          {(authLoading || dataLoading) && <p className="mt-2 text-sm text-blue-200">Загрузка данных из API...</p>}
          {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
        </div>
      </div>
    </div>
  );
}
