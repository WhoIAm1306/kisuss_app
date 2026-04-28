import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router';
import { Check, ChevronRight, ChevronLeft, FileText, Info, ArrowLeft } from 'lucide-react';
import { CONTRACTS, GOST_DOCUMENT_TYPES, USERS } from '../data/mockData';

const STEPS = [
  { id: 1, label: 'Привязка к ГК', icon: '🏗️' },
  { id: 2, label: 'Тип документа', icon: '📄' },
  { id: 3, label: 'Атрибуты ОД', icon: '📋' },
  { id: 4, label: 'Маршрут', icon: '🔀' },
  { id: 5, label: 'Подтверждение', icon: '✅' },
];

export default function DocumentWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    contractId: searchParams.get('contract') || '',
    stageId: searchParams.get('stage') || '',
    substageId: searchParams.get('substage') || '',
    documentTypeId: '',
    name: '',
    uniqueDesignation: '',
    executor: '',
    sheets: '',
    format: 'А4',
    gostCode: '',
    classification: 'Открытый',
    infoDate1: '',
    rpDeliveryDate1: '',
    packageLetterTransferDate: '',
    notes: '',
    routeType: 'sequential',
    approvers: [] as string[],
    needsRoute: true,
  });

  const selectedContract = CONTRACTS.find(c => c.id === form.contractId);
  const selectedStage = selectedContract?.stages.find(s => s.id === form.stageId);
  const selectedDocType = GOST_DOCUMENT_TYPES.find(t => t.id === form.documentTypeId);

  const setField = (field: string, value: any) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const toggleApprover = (name: string) => {
    setForm(prev => ({
      ...prev,
      approvers: prev.approvers.includes(name)
        ? prev.approvers.filter(a => a !== name)
        : [...prev.approvers, name],
    }));
  };

  const canNext = () => {
    if (step === 1) return !!(form.contractId && form.stageId && form.substageId);
    if (step === 2) return !!form.documentTypeId;
    if (step === 3) return !!(form.name && form.uniqueDesignation && form.executor);
    return true;
  };

  const handleFinish = () => navigate('/documents');

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/documents" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-slate-800">Создание ГОСТ-документа</h1>
          <p className="text-slate-500 text-sm">Мастер создания · Шаг {step} из {STEPS.length}</p>
        </div>
      </div>

      {/* Progress steps */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <div
                className={`flex items-center gap-2 cursor-pointer ${step >= s.id ? 'opacity-100' : 'opacity-40'}`}
                onClick={() => step > s.id && setStep(s.id)}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                  step > s.id ? 'bg-green-500 text-white' :
                  step === s.id ? 'bg-blue-600 text-white' :
                  'bg-slate-100 text-slate-400'
                }`}>
                  {step > s.id ? <Check className="w-4 h-4" /> : s.id}
                </div>
                <span className={`text-sm hidden sm:block ${step === s.id ? 'text-blue-600 font-medium' : 'text-slate-500'}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${step > s.id ? 'bg-green-400' : 'bg-slate-100'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
        {/* Step 1: Привязка к ГК */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🏗️</span>
              <h2 className="text-slate-800">Привязка к государственному контракту</h2>
            </div>
            <p className="text-sm text-slate-500">Выберите ГК, этап и подэтап для документа</p>

            <div>
              <label className="block text-sm text-slate-600 mb-2">Государственный контракт *</label>
              <select
                value={form.contractId}
                onChange={e => { setField('contractId', e.target.value); setField('stageId', ''); setField('substageId', ''); }}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
              >
                <option value="">— Выберите ГК —</option>
                {CONTRACTS.filter(c => c.status === 'active' || c.status === 'draft').map(c => (
                  <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                ))}
              </select>
            </div>

            {selectedContract && (
              <div>
                <label className="block text-sm text-slate-600 mb-2">Этап *</label>
                <select
                  value={form.stageId}
                  onChange={e => { setField('stageId', e.target.value); setField('substageId', ''); }}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                >
                  <option value="">— Выберите этап —</option>
                  {selectedContract.stages.map(s => (
                    <option key={s.id} value={s.id}>Этап {s.number}: {s.name}</option>
                  ))}
                </select>
              </div>
            )}

            {selectedStage && (
              <div>
                <label className="block text-sm text-slate-600 mb-2">Подэтап *</label>
                <select
                  value={form.substageId}
                  onChange={e => setField('substageId', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                >
                  <option value="">— Выберите подэтап —</option>
                  {selectedStage.substages.map(ss => (
                    <option key={ss.id} value={ss.id}>Подэтап {ss.number}: {ss.name}</option>
                  ))}
                </select>
              </div>
            )}

            {form.substageId && (
              <div className="p-3 bg-green-50 border border-green-100 rounded-lg flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                <div className="text-sm text-green-700">
                  Выбрана иерархия: <strong>{selectedContract?.code}</strong> → Этап {selectedStage?.number} → Подэтап {selectedStage?.substages.find(ss => ss.id === form.substageId)?.number}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Тип документа */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📄</span>
              <h2 className="text-slate-800">Тип ГОСТ-документа</h2>
            </div>
            <p className="text-sm text-slate-500">Выберите тип из справочника</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
              {GOST_DOCUMENT_TYPES.map(t => (
                <div
                  key={t.id}
                  onClick={() => { setField('documentTypeId', t.id); setField('gostCode', t.gostNumber); }}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${form.documentTypeId === t.id ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-300'}`}
                >
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                    <span className="text-sm font-semibold text-indigo-600">{t.code}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-700 truncate">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.gostNumber}</div>
                  </div>
                  {form.documentTypeId === t.id && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                </div>
              ))}
            </div>
            {selectedDocType && (
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div className="text-sm text-blue-700">{selectedDocType.description}</div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Атрибуты ОД */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📋</span>
              <h2 className="text-slate-800">Атрибуты ОД</h2>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-700 flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              Заполните обязательные поля (отмечены *). Остальные можно заполнить позже.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-slate-600 mb-1.5">Наименование документа *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setField('name', e.target.value)}
                  placeholder="Введите полное наименование..."
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Уникальное обозначение *</label>
                <input
                  type="text"
                  value={form.uniqueDesignation}
                  onChange={e => setField('uniqueDesignation', e.target.value)}
                  placeholder={`${selectedContract?.code || 'ГК'}-${selectedDocType?.code || 'ТО'}-XXX`}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Исполнитель *</label>
                <select
                  value={form.executor}
                  onChange={e => setField('executor', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                >
                  <option value="">— Выберите исполнителя —</option>
                  {USERS.filter(u => u.role === 'executor').map(u => (
                    <option key={u.id} value={u.name}>{u.name} — {u.department}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Количество листов</label>
                <input
                  type="number"
                  value={form.sheets}
                  onChange={e => setField('sheets', e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Формат</label>
                <select
                  value={form.format}
                  onChange={e => setField('format', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                >
                  {['А0', 'А1', 'А2', 'А3', 'А4'].map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Гриф</label>
                <select
                  value={form.classification}
                  onChange={e => setField('classification', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white"
                >
                  {['Открытый', 'Для служебного пользования', 'Конфиденциально'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Дата сведений (info_date_1)</label>
                <input
                  type="date"
                  value={form.infoDate1}
                  onChange={e => setField('infoDate1', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Дата передачи РП (rp_delivery_date_1)</label>
                <input
                  type="date"
                  value={form.rpDeliveryDate1}
                  onChange={e => setField('rpDeliveryDate1', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1.5">Дата передачи пакета (package_letter_transfer_date)</label>
                <input
                  type="date"
                  value={form.packageLetterTransferDate}
                  onChange={e => setField('packageLetterTransferDate', e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-slate-600 mb-1.5">Примечание</label>
                <textarea
                  value={form.notes}
                  onChange={e => setField('notes', e.target.value)}
                  rows={2}
                  placeholder="Дополнительные сведения..."
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Маршрут */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🔀</span>
              <h2 className="text-slate-800">Маршрут согласования</h2>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-2">Запустить маршрут?</label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={form.needsRoute} onChange={() => setField('needsRoute', true)} className="text-blue-600" />
                  <span className="text-sm text-slate-700">Да, сразу отправить на согласование</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={!form.needsRoute} onChange={() => setField('needsRoute', false)} className="text-blue-600" />
                  <span className="text-sm text-slate-700">Нет, сохранить черновиком</span>
                </label>
              </div>
            </div>

            {form.needsRoute && (
              <>
                <div>
                  <label className="block text-sm text-slate-600 mb-2">Тип маршрута</label>
                  <div className="flex gap-3">
                    {[
                      { v: 'sequential', label: 'Последовательный', desc: 'Один за другим' },
                      { v: 'parallel', label: 'Параллельный', desc: 'Одновременно' },
                    ].map(opt => (
                      <label key={opt.v} className={`flex-1 flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${form.routeType === opt.v ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-300'}`}>
                        <input type="radio" checked={form.routeType === opt.v} onChange={() => setField('routeType', opt.v)} className="shrink-0" />
                        <div>
                          <div className="text-sm font-medium text-slate-700">{opt.label}</div>
                          <div className="text-xs text-slate-400">{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-2">Согласующие (выберите из списка)</label>
                  <div className="space-y-2">
                    {USERS.filter(u => u.role === 'approver').map(u => (
                      <label key={u.id} className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${form.approvers.includes(u.name) ? 'border-blue-300 bg-blue-50' : 'border-slate-100 hover:border-slate-300'}`}>
                        <input
                          type="checkbox"
                          checked={form.approvers.includes(u.name)}
                          onChange={() => toggleApprover(u.name)}
                          className="text-blue-600"
                        />
                        <div>
                          <div className="text-sm font-medium text-slate-700">{u.name}</div>
                          <div className="text-xs text-slate-400">{u.department}</div>
                        </div>
                        {form.approvers.includes(u.name) && (
                          <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                            Шаг {form.approvers.indexOf(u.name) + 1}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 5: Подтверждение */}
        {step === 5 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">✅</span>
              <h2 className="text-slate-800">Подтверждение создания</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: 'ГК / Этап / Подэтап', value: `${selectedContract?.code} → ${selectedStage?.name} → ${selectedStage?.substages.find(ss => ss.id === form.substageId)?.name}` },
                { label: 'Тип документа', value: `${selectedDocType?.code} — ${selectedDocType?.name}` },
                { label: 'Наименование', value: form.name },
                { label: 'Уникальное обозначение', value: form.uniqueDesignation },
                { label: 'Исполнитель', value: form.executor },
                { label: 'Листов / Формат', value: `${form.sheets || 0} л. / ${form.format}` },
                { label: 'Гриф', value: form.classification },
                { label: 'Маршрут', value: form.needsRoute ? `${form.routeType === 'sequential' ? 'Последовательный' : 'Параллельный'} (${form.approvers.length} согласующих)` : 'Черновик (без маршрута)' },
              ].map(({ label, value }) => (
                <div key={label} className="flex gap-3 py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-400 w-48 shrink-0">{label}</span>
                  <span className="text-sm text-slate-700">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => step > 1 ? setStep(step - 1) : navigate('/documents')}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Назад
        </button>
        {step < STEPS.length ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canNext()}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white rounded-lg text-sm transition-colors"
          >
            Далее <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="flex items-center gap-2 px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors"
          >
            <Check className="w-4 h-4" /> Создать документ
          </button>
        )}
      </div>
    </div>
  );
}
