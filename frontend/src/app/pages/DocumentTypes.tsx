import React, { useState } from 'react';
import { Search, Plus, BookOpen, ChevronRight, FileText } from 'lucide-react';
import { GOST_DOCUMENT_TYPES } from '../data/mockData';

export default function DocumentTypes() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const filtered = GOST_DOCUMENT_TYPES.filter(t =>
    !search || t.code.toLowerCase().includes(search.toLowerCase()) ||
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.gostNumber.toLowerCase().includes(search.toLowerCase())
  );

  const selectedType = GOST_DOCUMENT_TYPES.find(t => t.id === selected);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Типы ГОСТ-документов</h1>
          <p className="text-slate-500 text-sm mt-0.5">Справочник типов документации и применяемых стандартов</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Добавить тип
        </button>
      </div>

      <div className="flex gap-5">
        {/* List */}
        <div className="flex-1 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Поиск по коду, наименованию, ГОСТ..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
              />
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {filtered.map(type => (
              <div
                key={type.id}
                onClick={() => setSelected(type.id)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${selected === type.id ? 'bg-blue-50 border-l-2 border-blue-500' : 'hover:bg-slate-50 border-l-2 border-transparent'}`}
              >
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-indigo-600">{type.code}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700 truncate">{type.name}</div>
                  <div className="text-xs text-slate-400">{type.gostNumber}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        {selectedType ? (
          <div className="w-72 bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-indigo-600">{selectedType.code}</span>
              </div>
              <h3 className="text-slate-800 leading-tight">{selectedType.name}</h3>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-400 mb-1">Нормативный документ</div>
                <div className="text-sm font-medium text-blue-600">{selectedType.gostNumber}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-400 mb-1">Описание</div>
                <div className="text-sm text-slate-600">{selectedType.description}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-400 mb-2">Обязательные атрибуты</div>
                <div className="space-y-1">
                  {selectedType.requiredFields.map(f => (
                    <div key={f} className="flex items-center gap-2 text-xs text-slate-600">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50">Редактировать</button>
              <button className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs hover:bg-blue-100">Применить</button>
            </div>
          </div>
        ) : (
          <div className="w-72 bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col items-center justify-center text-center">
            <BookOpen className="w-10 h-10 text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm">Выберите тип документа для просмотра деталей</p>
          </div>
        )}
      </div>

      {/* Summary table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-slate-700">Матрица: Тип → ГОСТ-стандарт</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Код</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Наименование</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">ГОСТ</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">Обяз. поля</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {GOST_DOCUMENT_TYPES.map(t => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">{t.code}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 text-xs">{t.name}</td>
                  <td className="px-4 py-3 text-blue-600 text-xs font-medium">{t.gostNumber}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{t.requiredFields.length} полей</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setSelected(t.id)} className="text-xs text-blue-600 hover:underline">Подробнее</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
