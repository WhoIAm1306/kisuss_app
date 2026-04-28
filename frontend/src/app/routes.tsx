import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Contracts from './pages/Contracts';
import ContractDetail from './pages/ContractDetail';
import DocumentTypes from './pages/DocumentTypes';
import Documents from './pages/Documents';
import DocumentWizard from './pages/DocumentWizard';
import DocumentCard from './pages/DocumentCard';
import RouteConstructor from './pages/RouteConstructor';
import ApproverWorkspace from './pages/ApproverWorkspace';
import TransferJournal from './pages/TransferJournal';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Admin from './pages/Admin';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'contracts', Component: Contracts },
      { path: 'contracts/:id', Component: ContractDetail },
      { path: 'document-types', Component: DocumentTypes },
      { path: 'documents', Component: Documents },
      { path: 'documents/new', Component: DocumentWizard },
      { path: 'documents/:id', Component: DocumentCard },
      { path: 'routes', Component: RouteConstructor },
      { path: 'approver', Component: ApproverWorkspace },
      { path: 'transfer-journal', Component: TransferJournal },
      { path: 'notifications', Component: Notifications },
      { path: 'reports', Component: Reports },
      { path: 'admin', Component: Admin },
    ],
  },
]);
