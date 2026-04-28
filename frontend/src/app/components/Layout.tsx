import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import {
  LayoutDashboard, FolderKanban, FileText, FilePlus, Route,
  CheckSquare, ArrowLeftRight, Bell, BarChart2, Settings,
  ChevronLeft, ChevronRight, LogOut, User, Menu, BookOpen,
  ChevronDown, AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS, NOTIFICATIONS } from '../data/mockData';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд', exact: true },
  { to: '/contracts', icon: FolderKanban, label: 'Справочник ГК' },
  { to: '/document-types', icon: BookOpen, label: 'Типы ГОСТ-документов' },
  { to: '/documents', icon: FileText, label: 'Реестр документов' },
  { to: '/routes', icon: Route, label: 'Маршруты согласования' },
  { to: '/approver', icon: CheckSquare, label: 'Рабочее место' },
  { to: '/transfer-journal', icon: ArrowLeftRight, label: 'Журнал передачи' },
  { to: '/notifications', icon: Bell, label: 'Уведомления и задачи' },
  { to: '/reports', icon: BarChart2, label: 'Отчёты' },
  { to: '/admin', icon: Settings, label: 'Администрирование' },
];

export const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const unreadCount = NOTIFICATIONS.filter(n => !n.read).length;

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`flex flex-col bg-[#0F2744] transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'} shrink-0`}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-4 border-b border-white/10 ${collapsed ? 'justify-center' : ''}`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-semibold leading-tight">ДОК-МЕНЕДЖЕР</div>
                <div className="text-blue-300 text-xs">ГОСТ-документы</div>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <div className="relative">
                <Icon className="w-4 h-4 shrink-0" />
                {label === 'Уведомления и задачи' && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className={`border-t border-white/10 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
          {!collapsed && (
            <div className="flex items-center gap-2 mb-2 px-1">
              <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="overflow-hidden">
                <div className="text-white text-xs font-medium truncate">{currentUser?.name?.split(' ')[0]} {currentUser?.name?.split(' ')[1]?.[0]}.</div>
                <div className="text-blue-300 text-xs">{currentUser ? ROLE_LABELS[currentUser.role] : ''}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-xs px-1 py-1 rounded w-full ${collapsed ? 'justify-center' : ''}`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Выйти</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-[calc(100%-8px)] w-5 h-8 bg-[#0F2744] border border-white/20 rounded-r-md flex items-center justify-center text-slate-400 hover:text-white transition-colors z-10"
          style={{ position: 'relative', margin: '0 auto' }}
        >
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <NavLink to="/notifications" className="relative p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </NavLink>
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700 leading-tight">
                  {currentUser?.name?.split(' ')[0]} {currentUser?.name?.split(' ')[1]?.[0]}.
                </div>
                <div className="text-xs text-slate-400">{currentUser ? ROLE_LABELS[currentUser.role] : ''}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};