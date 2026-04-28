import React, { useState } from 'react';
import { useParams, Link } from 'react-router';
import {
  ChevronRight, ChevronDown, FolderOpen, FileText, Plus,
  Calendar, CheckCircle2, Circle, Clock, AlertCircle, ArrowLeft
} from 'lucide-react';
import { CONTRACTS, DOCUMENTS, ContractStatus } from '../data/mockData';
import { ContractStatusBadge, DocumentStatusBadge } from '../components/StatusBadge';

const StageStatusIcon = ({ status }: { status: ContractStatus }) => {
  if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-green-500" />;
  if (status === 'active') return <Clock className="w-4 h-4 text-blue-500" />;
  if (status === 'suspended') return <AlertCircle className="w-4 h-4 text-amber-500" />;
  return <Circle className="w-4 h-4 text-slate-300" />;
};

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const contract = CONTRACTS.find(c => c.id === id);
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set(['s1', 's2']));
  const [expandedSubstages, setExpandedSubstages] = useState<Set<string>>(new Set(['ss1', 'ss4']));

  if (!contract) return (
    <div className="p-6 text-center text-slate-400">ГК не найден</div>
  );

  const toggleStage = (id: string) => {
    setExpandedStages(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSubstage = (id: string) => {
    setExpandedSubstages(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const pct = contract.totalDocuments > 0 ? Math.round((contract.readyDocuments / contract.totalDocuments) * 100) : 0;

  return (
    <div className="p-6 space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/contracts" className="hover:text-blue-600 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Справочник ГК
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-700 font-medium">{contract.code}</span>
      </div>

      {/* Contract header */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
              <FolderOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xl font-semibold text-slate-800">{contract.code}</span>
                <ContractStatusBadge status={contract.status} />
              </div>
              <p className="text-slate-600 mb-3">{contract.name}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div><span className="text-slate-400 text-xs">Заказчик</span><br /><span className="text-slate-700">{contract.customer}</span></div>
                <div><span className="text-slate-400 text-xs">Подрядчик</span><br /><span className="text-slate-700">{contract.contractor}</span></div>
                <div><span className="text-slate-400 text-xs">Начало</span><br /><span className="text-slate-700">{contract.startDate}</span></div>
                <div><span className="text-slate-400 text-xs">Окончание</span><br /><span className="text-slate-700">{contract.endDate}</span></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-slate-700">{contract.totalDocuments}</div>
              <div className="text-xs text-slate-400">Документов</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-indigo-600">{contract.readyDocuments}</div>
              <div className="text-xs text-slate-400">Выпущено</div>
            </div>
            {contract.overdueDocuments > 0 && (
              <div className="text-center">
                <div className="text-2xl font-semibold text-red-600">{contract.overdueDocuments}</div>
                <div className="text-xs text-slate-400">Просрочено</div>
              </div>
            )}
            <div className="w-32">
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-slate-500">Готовность</span>
                <span className="text-xs font-semibold text-indigo-600">{pct}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stages tree */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-slate-700">Структура ГК: Этапы и подэтапы</h3>
          <button className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 px-3 py-1.5 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Добавить этап
          </button>
        </div>

        {contract.stages.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            <FolderOpen className="w-10 h-10 mx-auto mb-3 text-slate-200" />
            <p>Этапы не добавлены</p>
            <button className="mt-3 text-blue-600 text-sm hover:underline">+ Добавить первый этап</button>
          </div>
        ) : (
          <div className="p-3 space-y-1.5">
            {contract.stages.map(stage => (
              <div key={stage.id}>
                {/* Stage */}
                <div
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${expandedStages.has(stage.id) ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                  onClick={() => toggleStage(stage.id)}
                >
                  <div className="shrink-0">
                    {expandedStages.has(stage.id)
                      ? <ChevronDown className="w-4 h-4 text-slate-400" />
                      : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                  <StageStatusIcon status={stage.status} />
                  <div className="flex-1 flex items-center gap-3 min-w-0">
                    <span className="text-sm font-medium text-slate-700">Этап {stage.number}: {stage.name}</span>
                    <ContractStatusBadge status={stage.status} size="sm" />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 shrink-0">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{stage.startDate} — {stage.endDate}</span>
                    <span className="text-slate-500">{stage.substages.length} подэтапов</span>
                  </div>
                </div>

                {/* Substages */}
                {expandedStages.has(stage.id) && (
                  <div className="ml-8 mt-1 space-y-0.5">
                    {stage.substages.map(ss => {
                      const ssDocs = DOCUMENTS.filter(d => d.substageId === ss.id);
                      return (
                        <div key={ss.id}>
                          <div
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${expandedSubstages.has(ss.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}
                            onClick={() => toggleSubstage(ss.id)}
                          >
                            <div className="shrink-0">
                              {expandedSubstages.has(ss.id)
                                ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                            </div>
                            <StageStatusIcon status={ss.status} />
                            <div className="flex-1 flex items-center gap-3 min-w-0">
                              <span className="text-sm text-slate-600">Подэтап {ss.number}: {ss.name}</span>
                              <ContractStatusBadge status={ss.status} size="sm" />
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-400 shrink-0">
                              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{ss.startDate} — {ss.endDate}</span>
                              <span className="text-slate-500 flex items-center gap-1"><FileText className="w-3 h-3" />{ssDocs.length} документов</span>
                              <Link
                                to={`/documents?substage=${ss.id}`}
                                onClick={e => e.stopPropagation()}
                                className="text-blue-600 hover:underline text-xs"
                              >
                                Реестр
                              </Link>
                              <Link
                                to={`/documents/new?substage=${ss.id}&contract=${contract.id}&stage=${stage.id}`}
                                onClick={e => e.stopPropagation()}
                                className="flex items-center gap-1 text-blue-600 hover:underline text-xs"
                              >
                                <Plus className="w-3 h-3" /> Добавить
                              </Link>
                            </div>
                          </div>

                          {/* Documents in substage */}
                          {expandedSubstages.has(ss.id) && ssDocs.length > 0 && (
                            <div className="ml-8 mt-1 mb-1 space-y-0.5">
                              {ssDocs.map(doc => (
                                <Link
                                  key={doc.id}
                                  to={`/documents/${doc.id}`}
                                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors group"
                                >
                                  <div className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center shrink-0">
                                    <span className="text-xs font-medium text-slate-500">{doc.documentTypeCode}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-xs text-slate-600 truncate group-hover:text-blue-600">{doc.name}</div>
                                    <div className="text-xs text-slate-400">{doc.uniqueDesignation} · v{doc.version}</div>
                                  </div>
                                  <DocumentStatusBadge status={doc.status} size="sm" />
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <button className="flex items-center gap-1.5 ml-10 text-xs text-slate-400 hover:text-blue-600 py-1.5 transition-colors">
                      <Plus className="w-3 h-3" /> Добавить подэтап
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
