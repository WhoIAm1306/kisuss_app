import React, { useState } from 'react';
import { Link } from 'react-router';
import {
  Plus, Trash2, GripVertical, ChevronRight, ArrowRight, X,
  Clock, Check, AlertCircle, Route, Edit, Paperclip,
  MapPin, Phone, Mail, Info, FileText, Package, Users,
  ChevronDown, ChevronUp, Upload, Tag, User
} from 'lucide-react';
import {
  APPROVAL_ROUTES, DOCUMENTS, USERS, ApprovalRoute, RouteStep, Attachment,
  STATUS_COLORS, STATUS_LABELS
} from '../data/mockData';
import { DocumentStatusBadge } from '../components/StatusBadge';

const ROUTE_STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидает', in_progress: 'В процессе', completed: 'Завершён', rejected: 'Отклонён'
};
const ROUTE_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};
const DOC_ITEM_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-slate-100 text-slate-500',
  in_progress: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};
const DOC_ITEM_STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидает', in_progress: 'В работе', approved: 'Согласован', rejected: 'Отклонён',
};
const FILE_TYPE_COLORS: Record<string, string> = {
  pdf: 'bg-red-50 text-red-700',
  dwg: 'bg-orange-50 text-orange-700',
  docx: 'bg-blue-50 text-blue-700',
  xlsx: 'bg-green-50 text-green-700',
  zip: 'bg-purple-50 text-purple-700',
  jpg: 'bg-pink-50 text-pink-700',
};

type WizardStep = 1 | 2 | 3;

interface BuilderStep {
  id: string;
  approver: string;
  role: string;
  department: string;
  address: string;
  phone: string;
  email: string;
  approverNotes: string;
  deadline: string;
  attachments: Array<{ name: string; fileType: string; size: string; comment: string }>;
}

const emptyBuilderStep = (): BuilderStep => ({
  id: Date.now().toString(),
  approver: '', role: '', department: '', address: '', phone: '', email: '',
  approverNotes: '', deadline: '', attachments: [],
});

export default function RouteConstructor() {
  const [selectedRoute, setSelectedRoute] = useState<string | null>(APPROVAL_ROUTES[0]?.id || null);
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [routeType, setRouteType] = useState<'sequential' | 'parallel'>('sequential');
  const [routeName, setRouteName] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [docComments, setDocComments] = useState<Record<string, string>>({});
  const [docStatuses, setDocStatuses] = useState<Record<string, string>>({});
  const [builderSteps, setBuilderSteps] = useState<BuilderStep[]>([emptyBuilderStep()]);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [expandedDocItem, setExpandedDocItem] = useState<string | null>(null);

  const route = APPROVAL_ROUTES.find(r => r.id === selectedRoute);
  const approverUsers = USERS.filter(u => u.role === 'approver' || u.role === 'manager');

  const resetWizard = () => {
    setRouteName('');
    setRouteType('sequential');
    setSelectedDocs([]);
    setDocComments({});
    setDocStatuses({});
    setBuilderSteps([emptyBuilderStep()]);
    setWizardStep(1);
    setExpandedStep(null);
  };

  const openWizard = () => { resetWizard(); setShowWizard(true); };
  const closeWizard = () => { setShowWizard(false); resetWizard(); };

  const addBuilderStep = () => setBuilderSteps(prev => [...prev, emptyBuilderStep()]);
  const removeBuilderStep = (id: string) => setBuilderSteps(prev => prev.filter(s => s.id !== id));
  const updateBuilderStep = (id: string, field: keyof BuilderStep, value: any) =>
    setBuilderSteps(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));

  const addAttachmentToStep = (stepId: string) => {
    const fakeFile = { name: `Документ_v1.0.pdf`, fileType: 'pdf', size: '2.3 МБ', comment: '' };
    setBuilderSteps(prev => prev.map(s => s.id === stepId ? { ...s, attachments: [...s.attachments, fakeFile] } : s));
  };

  const toggleDoc = (docId: string) => {
    setSelectedDocs(prev => prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]);
  };

  const canGoNext = () => {
    if (wizardStep === 1) return routeName.trim().length > 0;
    if (wizardStep === 2) return selectedDocs.length > 0;
    if (wizardStep === 3) return builderSteps.some(s => s.approver);
    return false;
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800">Маршруты согласования</h1>
          <p className="text-slate-500 text-sm mt-0.5">Комплекты документов — маршруты подписания</p>
        </div>
        <button
          onClick={openWizard}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Создать маршрут комплекта
        </button>
      </div>

      {/* Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            {/* Wizard header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-slate-800">Создание маршрута комплекта</h3>
                <div className="flex items-center gap-2 mt-2">
                  {[
                    { n: 1, label: 'Параметры' },
                    { n: 2, label: 'Документы' },
                    { n: 3, label: 'Согласующие' },
                  ].map(s => (
                    <React.Fragment key={s.n}>
                      <div className={`flex items-center gap-1.5 text-xs ${wizardStep === s.n ? 'text-blue-600' : wizardStep > s.n ? 'text-green-600' : 'text-slate-400'}`}>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                          wizardStep === s.n ? 'bg-blue-600 text-white' :
                          wizardStep > s.n ? 'bg-green-500 text-white' :
                          'bg-slate-200 text-slate-500'
                        }`}>
                          {wizardStep > s.n ? <Check className="w-3 h-3" /> : s.n}
                        </div>
                        {s.label}
                      </div>
                      {s.n < 3 && <div className="w-6 h-0.5 bg-slate-100" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <button onClick={closeWizard} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            {/* Wizard content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

              {/* STEP 1: Route params */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                    <Info className="w-4 h-4 shrink-0" />
                    Документы никогда не запускаются в маршрут по одному. Создайте комплект — добавьте несколько документов и настройте общую цепочку согласующих.
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Название комплекта маршрута <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      value={routeName}
                      onChange={e => setRouteName(e.target.value)}
                      placeholder="Например: Комплект ПД — Этап 2.1 (Архитектурные решения)"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Тип маршрута</label>
                    <div className="grid grid-cols-2 gap-3">
                      {(['sequential', 'parallel'] as const).map(t => (
                        <button
                          key={t}
                          onClick={() => setRouteType(t)}
                          className={`p-3 border-2 rounded-xl text-left transition-colors ${routeType === t ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-200'}`}
                        >
                          <div className="text-sm font-medium text-slate-700">
                            {t === 'sequential' ? 'Последовательный' : 'Параллельный'}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {t === 'sequential' ? 'Каждый согласует после предыдущего' : 'Все согласуют одновременно'}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Document selection */}
              {wizardStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Выберите документы для комплекта</span>
                    {selectedDocs.length > 0 && (
                      <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        Выбрано: {selectedDocs.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {DOCUMENTS.filter(d => d.status === 'draft' || d.status === 'revision' || d.status === 'in_review').map(doc => {
                      const selected = selectedDocs.includes(doc.id);
                      return (
                        <div
                          key={doc.id}
                          onClick={() => toggleDoc(doc.id)}
                          className={`flex items-start gap-3 p-3 border-2 rounded-xl cursor-pointer transition-colors ${
                            selected ? 'border-blue-400 bg-blue-50' : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5 ${selected ? 'bg-blue-600' : 'border-2 border-slate-300 bg-white'}`}>
                            {selected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs text-indigo-600">{doc.uniqueDesignation}</span>
                              <DocumentStatusBadge status={doc.status} size="sm" />
                            </div>
                            <div className="text-xs text-slate-700 mt-0.5 line-clamp-1">{doc.name}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{doc.executor}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Per-doc status and comment for selected docs */}
                  {selectedDocs.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="text-sm font-medium text-slate-600">Начальный статус и комментарий по каждому документу:</div>
                      {selectedDocs.map(docId => {
                        const doc = DOCUMENTS.find(d => d.id === docId);
                        if (!doc) return null;
                        return (
                          <div key={docId} className="p-3 border border-slate-100 rounded-xl space-y-2">
                            <div className="text-xs font-medium text-slate-700">{doc.uniqueDesignation} — {doc.name}</div>
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={docStatuses[docId] || 'pending'}
                                onChange={e => setDocStatuses(p => ({...p, [docId]: e.target.value}))}
                                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
                              >
                                <option value="pending">Ожидает</option>
                                <option value="in_progress">В работе</option>
                              </select>
                              <input
                                type="text"
                                value={docComments[docId] || ''}
                                onChange={e => setDocComments(p => ({...p, [docId]: e.target.value}))}
                                placeholder="Комментарий..."
                                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: Approvers with contact info */}
              {wizardStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Шаги согласования (подписанты)</span>
                    <button onClick={addBuilderStep} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                      <Plus className="w-3.5 h-3.5" /> Добавить шаг
                    </button>
                  </div>

                  {/* Visual chain preview */}
                  {builderSteps.some(s => s.approver) && (
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <div className="text-xs text-slate-500 mb-2">Цепочка согласования:</div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {builderSteps.filter(s => s.approver).map((s, i) => (
                          <React.Fragment key={s.id}>
                            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                              <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-xs text-blue-600 font-bold shrink-0">{i + 1}</div>
                              <span className="text-xs text-slate-700">{s.approver.split(' ')[0]}</span>
                              {s.role && <span className="text-xs text-slate-400">({s.role})</span>}
                            </div>
                            {i < builderSteps.filter(s => s.approver).length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {builderSteps.map((step, i) => (
                      <div key={step.id} className="border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                          onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                        >
                          <GripVertical className="w-4 h-4 text-slate-300 cursor-grab shrink-0" />
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">{i + 1}</div>
                          <div className="flex-1 text-sm text-slate-700">
                            {step.approver || <span className="text-slate-400 italic">— не выбран —</span>}
                            {step.role && <span className="text-xs text-slate-400 ml-2">({step.role})</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            {step.attachments.length > 0 && (
                              <span className="text-xs text-slate-400 flex items-center gap-0.5">
                                <Paperclip className="w-3 h-3" />{step.attachments.length}
                              </span>
                            )}
                            {expandedStep === step.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                            <button
                              onClick={e => { e.stopPropagation(); removeBuilderStep(step.id); }}
                              className="text-slate-300 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </button>

                        {expandedStep === step.id && (
                          <div className="px-4 pb-4 pt-3 space-y-3 bg-white">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">Согласующий / Подписант</label>
                                <select
                                  value={step.approver}
                                  onChange={e => {
                                    const user = USERS.find(u => u.name === e.target.value);
                                    updateBuilderStep(step.id, 'approver', e.target.value);
                                    if (user) {
                                      updateBuilderStep(step.id, 'department', user.department);
                                      updateBuilderStep(step.id, 'email', user.email || '');
                                      updateBuilderStep(step.id, 'phone', user.phone || '');
                                      updateBuilderStep(step.id, 'address', user.address || '');
                                    }
                                  }}
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                >
                                  <option value="">— Выберите —</option>
                                  {approverUsers.map(u => (
                                    <option key={u.id} value={u.name}>{u.name} ({u.department})</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">Роль / должность</label>
                                <input
                                  type="text"
                                  value={step.role}
                                  onChange={e => updateBuilderStep(step.id, 'role', e.target.value)}
                                  placeholder="ГИП, Нормоконтроль..."
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-slate-500 mb-1 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</label>
                                <input
                                  type="email"
                                  value={step.email}
                                  onChange={e => updateBuilderStep(step.id, 'email', e.target.value)}
                                  placeholder="example@org.ru"
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-slate-500 mb-1 flex items-center gap-1"><Phone className="w-3 h-3" /> Телефон</label>
                                <input
                                  type="text"
                                  value={step.phone}
                                  onChange={e => updateBuilderStep(step.id, 'phone', e.target.value)}
                                  placeholder="+7 (495) 123-45-67"
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs text-slate-500 mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> Адрес (кабинет)</label>
                              <input
                                type="text"
                                value={step.address}
                                onChange={e => updateBuilderStep(step.id, 'address', e.target.value)}
                                placeholder="115432, г. Москва, ул. Ленина, д. 45, каб. 315"
                                className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">Срок согласования</label>
                                <input
                                  type="date"
                                  value={step.deadline}
                                  onChange={e => updateBuilderStep(step.id, 'deadline', e.target.value)}
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-slate-500 mb-1">Примечание о согласующем</label>
                                <input
                                  type="text"
                                  value={step.approverNotes}
                                  onChange={e => updateBuilderStep(step.id, 'approverNotes', e.target.value)}
                                  placeholder="Что именно согласует..."
                                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                              </div>
                            </div>

                            {/* Attachments for this step */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-xs text-slate-500 flex items-center gap-1"><Paperclip className="w-3 h-3" /> Вложения (файлы направляемые на согласование)</label>
                                <button
                                  onClick={() => addAttachmentToStep(step.id)}
                                  className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                                >
                                  <Upload className="w-3 h-3" /> Прикрепить файл
                                </button>
                              </div>
                              {step.attachments.length === 0 ? (
                                <div className="p-2 border-2 border-dashed border-slate-200 rounded-lg text-center">
                                  <button
                                    onClick={() => addAttachmentToStep(step.id)}
                                    className="text-xs text-slate-400 hover:text-blue-600 transition-colors"
                                  >
                                    + Перетащите файл или нажмите для загрузки
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  {step.attachments.map((att, ai) => (
                                    <div key={ai} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-50 text-slate-600'}`}>
                                      <Paperclip className="w-3 h-3 shrink-0" />
                                      <span className="text-xs flex-1">{att.name}</span>
                                      <span className="text-xs opacity-60">{att.size}</span>
                                      <button
                                        onClick={() => updateBuilderStep(step.id, 'attachments', step.attachments.filter((_, j) => j !== ai))}
                                        className="hover:opacity-70"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Wizard footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 shrink-0">
              <button
                onClick={wizardStep === 1 ? closeWizard : () => setWizardStep(prev => (prev - 1) as WizardStep)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
              >
                {wizardStep === 1 ? 'Отмена' : '← Назад'}
              </button>
              <div className="text-xs text-slate-400">Шаг {wizardStep} из 3</div>
              {wizardStep < 3 ? (
                <button
                  disabled={!canGoNext()}
                  onClick={() => setWizardStep(prev => (prev + 1) as WizardStep)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white rounded-lg text-sm transition-colors"
                >
                  Далее →
                </button>
              ) : (
                <button
                  disabled={!canGoNext()}
                  onClick={() => { closeWizard(); }}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-200 text-white rounded-lg text-sm transition-colors"
                >
                  Запустить маршрут
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main layout */}
      <div className="flex gap-5">
        {/* Route packages list */}
        <div className="w-80 shrink-0 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 flex items-center gap-1.5">
              <Package className="w-4 h-4" /> Комплекты ({APPROVAL_ROUTES.length})
            </span>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-[70vh]">
            {APPROVAL_ROUTES.map(r => (
              <div
                key={r.id}
                onClick={() => setSelectedRoute(r.id)}
                className={`px-4 py-3 cursor-pointer transition-colors ${selectedRoute === r.id ? 'bg-blue-50 border-l-2 border-blue-500' : 'hover:bg-slate-50 border-l-2 border-transparent'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${ROUTE_STATUS_COLORS[r.status]}`}>
                    {ROUTE_STATUS_LABELS[r.status]}
                  </span>
                  <span className="text-xs text-slate-400">{r.type === 'sequential' ? 'Послед.' : 'Парал.'}</span>
                </div>
                <div className="text-xs font-medium text-slate-700 line-clamp-2 mb-1">{r.name}</div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-0.5"><FileText className="w-3 h-3" />{r.documentIds.length} doc</span>
                  <span>·</span>
                  <span className="flex items-center gap-0.5"><Users className="w-3 h-3" />{r.steps.length} шагов</span>
                  <span>·</span>
                  <span>{r.steps.filter(s => s.status === 'approved').length} ✓</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">{r.createdAt}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Route detail */}
        <div className="flex-1 min-w-0">
          {route ? (
            <div className="space-y-4">
              {/* Package header */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-slate-700">{route.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${ROUTE_STATUS_COLORS[route.status]}`}>
                        {ROUTE_STATUS_LABELS[route.status]}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-slate-500 mt-2">
                      <span>Тип: {route.type === 'sequential' ? 'Последовательный' : 'Параллельный'}</span>
                      <span>Создан: {route.createdAt}</span>
                      {route.startedAt && <span>Запущен: {route.startedAt}</span>}
                      {route.completedAt && <span>Завершён: {route.completedAt}</span>}
                    </div>
                  </div>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                    <Edit className="w-3.5 h-3.5" /> Редактировать
                  </button>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-xs text-slate-500">Прогресс согласования</span>
                    <span className="text-xs font-medium text-slate-700">
                      {route.steps.filter(s => s.status === 'approved').length} / {route.steps.length} шагов
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full transition-all"
                      style={{ width: `${(route.steps.filter(s => s.status === 'approved').length / route.steps.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Documents in this package */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-600">Документы комплекта ({route.documentIds.length})</span>
                </div>
                <div className="divide-y divide-slate-50">
                  {route.documentIds.map(docId => {
                    const doc = DOCUMENTS.find(d => d.id === docId);
                    const item = route.documentItems.find(di => di.documentId === docId);
                    if (!doc) return null;
                    const isExpanded = expandedDocItem === docId;
                    return (
                      <div key={docId}>
                        <button
                          className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors text-left"
                          onClick={() => setExpandedDocItem(isExpanded ? null : docId)}
                        >
                          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-indigo-600">{doc.documentTypeCode}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs text-indigo-600">{doc.uniqueDesignation}</span>
                              <DocumentStatusBadge status={doc.status} size="sm" />
                              {item && (
                                <span className={`text-xs px-2 py-0.5 rounded-full ${DOC_ITEM_STATUS_COLORS[item.status]}`}>
                                  {DOC_ITEM_STATUS_LABELS[item.status]}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-600 truncate mt-0.5">{doc.name}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Link
                              to={`/documents/${doc.id}`}
                              className="text-xs text-blue-600 hover:underline"
                              onClick={e => e.stopPropagation()}
                            >
                              Открыть
                            </Link>
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-300" /> : <ChevronDown className="w-4 h-4 text-slate-300" />}
                          </div>
                        </button>
                        {isExpanded && item && (
                          <div className="px-5 pb-3 bg-slate-50 border-t border-slate-100">
                            <div className="mt-2 space-y-2">
                              <div className="flex items-center gap-2">
                                <label className="text-xs text-slate-500 w-24">Статус:</label>
                                <select
                                  defaultValue={item.status}
                                  className="flex-1 px-2 py-1 border border-slate-200 rounded text-xs bg-white focus:outline-none"
                                >
                                  <option value="pending">Ожидает</option>
                                  <option value="in_progress">В работе</option>
                                  <option value="approved">Согласован</option>
                                  <option value="rejected">Отклонён</option>
                                </select>
                              </div>
                              <div className="flex items-center gap-2">
                                <label className="text-xs text-slate-500 w-24">Комментарий:</label>
                                <input
                                  type="text"
                                  defaultValue={item.comment}
                                  placeholder="Комментарий по документу..."
                                  className="flex-1 px-2 py-1 border border-slate-200 rounded text-xs focus:outline-none"
                                />
                              </div>
                              {item.updatedAt && (
                                <div className="text-xs text-slate-400">Обновлено: {item.updatedAt}</div>
                              )}
                              <button className="text-xs text-blue-600 hover:underline">Сохранить</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Approver steps */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-600">Цепочка согласования ({route.steps.length} шагов)</span>
                </div>
                <div className="p-5">
                  <div className="space-y-0">
                    {route.steps.map((step, i) => (
                      <div key={step.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 ${
                            step.status === 'approved' ? 'bg-green-500 border-green-500 text-white' :
                            step.status === 'rejected' ? 'bg-red-500 border-red-500 text-white' :
                            step.status === 'in_progress' ? 'bg-blue-500 border-blue-500 text-white' :
                            'bg-white border-slate-200 text-slate-400'
                          }`}>
                            {step.status === 'approved' ? <Check className="w-4 h-4" /> :
                             step.status === 'rejected' ? <X className="w-4 h-4" /> :
                             step.status === 'in_progress' ? <Clock className="w-4 h-4" /> :
                             <span className="text-sm">{step.order}</span>}
                          </div>
                          {i < route.steps.length - 1 && (
                            <div className={`w-0.5 flex-1 min-h-8 ${step.status === 'approved' ? 'bg-green-200' : 'bg-slate-100'}`} />
                          )}
                        </div>
                        <div className="pb-5 flex-1 pt-1">
                          <div className="p-3 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-medium text-slate-700">{step.approver}</span>
                                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{step.role}</span>
                                  {step.status === 'in_progress' && (
                                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                      <Clock className="w-3 h-3" /> Ожидает ответа
                                    </span>
                                  )}
                                </div>
                                {step.department && (
                                  <div className="text-xs text-slate-400 mt-0.5">{step.department}</div>
                                )}
                                <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                                  {step.email && (
                                    <span className="flex items-center gap-1 text-xs text-slate-500">
                                      <Mail className="w-3 h-3 text-slate-400" />{step.email}
                                    </span>
                                  )}
                                  {step.phone && (
                                    <span className="flex items-center gap-1 text-xs text-slate-500">
                                      <Phone className="w-3 h-3 text-slate-400" />{step.phone}
                                    </span>
                                  )}
                                </div>
                                {step.address && (
                                  <div className="flex items-start gap-1 mt-1">
                                    <MapPin className="w-3 h-3 text-slate-300 mt-0.5 shrink-0" />
                                    <span className="text-xs text-slate-400">{step.address}</span>
                                  </div>
                                )}
                                {step.approverNotes && (
                                  <div className="mt-1.5 text-xs text-slate-500 italic border-l-2 border-slate-200 pl-2">{step.approverNotes}</div>
                                )}
                                <div className="text-xs text-slate-400 mt-1.5">Срок: {step.deadline}</div>
                              </div>
                              {step.completedAt && (
                                <span className="text-xs text-slate-400 shrink-0">{step.completedAt}</span>
                              )}
                            </div>
                            {step.comment && (
                              <div className="mt-2 p-2.5 bg-slate-50 rounded-lg border-l-2 border-slate-300">
                                <div className="text-xs text-slate-400 mb-0.5">Комментарий:</div>
                                <div className="text-sm text-slate-600">{step.comment}</div>
                              </div>
                            )}
                            {/* Attachments */}
                            {step.attachments.length > 0 && (
                              <div className="mt-2">
                                <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                                  <Paperclip className="w-3 h-3" /> Вложения ({step.attachments.length}):
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {step.attachments.map(att => (
                                    <button
                                      key={att.id}
                                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs hover:opacity-80 transition-opacity ${FILE_TYPE_COLORS[att.fileType] || 'bg-slate-100 text-slate-600'}`}
                                    >
                                      <Paperclip className="w-3 h-3" />
                                      <span>{att.name}</span>
                                      {att.version && <span className="opacity-60">v{att.version}</span>}
                                      <span className="opacity-50">{att.size}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
              <Route className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400">Выберите маршрут для просмотра деталей</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
