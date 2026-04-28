import { apiClient } from './client';
import type { RegistryBootstrapData } from '../data/mockData';

export const registryApi = {
  loadBootstrap: async (): Promise<RegistryBootstrapData> => {
    const [contracts, documents, documentTypes, approvalRoutes, transferJournal] = await Promise.all([
      registryApi.listContracts(),
      registryApi.listDocuments(),
      registryApi.listDocumentTypes(),
      registryApi.listRoutes(),
      registryApi.listTransferJournal(),
    ]);

    return {
      contracts,
      documents,
      documentTypes,
      approvalRoutes,
      transferJournal,
    } as RegistryBootstrapData;
  },
  listContracts: () => fetchJson('/api/v1/contracts'),
  listDocuments: () => fetchJson('/api/v1/documents'),
  listDocumentTypes: () => fetchJson('/api/v1/document-types'),
  listRoutes: () => fetchJson('/api/v1/routes'),
  listTransferJournal: () => fetchJson('/api/v1/transfer-journal'),
  health: apiClient.health,
};

async function fetchJson(path: string) {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090'}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed ${response.status}`);
  }
  return response.json();
}
