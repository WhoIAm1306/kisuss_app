import React from 'react';
import { DocumentStatus, ContractStatus, STATUS_LABELS, STATUS_COLORS, CONTRACT_STATUS_LABELS, CONTRACT_STATUS_COLORS } from '../data/mockData';

interface DocumentStatusBadgeProps {
  status: DocumentStatus;
  size?: 'sm' | 'md';
}

export const DocumentStatusBadge: React.FC<DocumentStatusBadgeProps> = ({ status, size = 'md' }) => {
  const colorClass = STATUS_COLORS[status] || 'bg-slate-100 text-slate-600';
  const label = STATUS_LABELS[status] || status;
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${colorClass} ${sizeClass}`}>
      {label}
    </span>
  );
};

interface ContractStatusBadgeProps {
  status: ContractStatus;
  size?: 'sm' | 'md';
}

export const ContractStatusBadge: React.FC<ContractStatusBadgeProps> = ({ status, size = 'md' }) => {
  const colorClass = CONTRACT_STATUS_COLORS[status] || 'bg-slate-100 text-slate-600';
  const label = CONTRACT_STATUS_LABELS[status] || status;
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${colorClass} ${sizeClass}`}>
      {label}
    </span>
  );
};
