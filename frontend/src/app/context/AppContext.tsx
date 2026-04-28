import React, { createContext, useContext, useMemo, useState } from 'react';
import { hydrateRegistryData, Role, User } from '../data/mockData';
import { sessionApi } from '../api/session';
import { registryApi } from '../api/registry';

interface AppContextType {
  currentUser: User | null;
  currentRole: Role | null;
  setCurrentUser: (user: User | null) => void;
  loginAsRole: (role: Role) => Promise<void>;
  isAuthenticated: boolean;
  logout: () => void;
  backendAvailable: boolean;
  authLoading: boolean;
  dataLoading: boolean;
}

const AppContext = createContext<AppContextType>({
  currentUser: null,
  currentRole: null,
  setCurrentUser: () => {},
  loginAsRole: async () => {},
  isAuthenticated: false,
  logout: () => {},
  backendAvailable: false,
  authLoading: false,
  dataLoading: false,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
  };

  const loginAsRole = async (role: Role) => {
    setAuthLoading(true);
    try {
      const user = await sessionApi.mockLogin(role);
      setCurrentUserState(user);
      setBackendAvailable(true);
      setDataLoading(true);
      try {
        const bootstrap = await registryApi.loadBootstrap();
        hydrateRegistryData(bootstrap);
      } catch (bootstrapError) {
        // Do not block login if bootstrap data temporarily unavailable.
        // User can still enter and work with already loaded in-memory data.
        setBackendAvailable(false);
        console.error('Failed to load bootstrap data from API:', bootstrapError);
      }
    } catch (error) {
      setBackendAvailable(false);
      throw error;
    } finally {
      setAuthLoading(false);
      setDataLoading(false);
    }
  };

  const logout = () => setCurrentUserState(null);

  const value = useMemo(
    () => ({
      currentUser,
      currentRole: currentUser?.role ?? null,
      setCurrentUser,
      loginAsRole,
      isAuthenticated: !!currentUser,
      logout,
      backendAvailable,
      authLoading,
      dataLoading,
    }),
    [authLoading, backendAvailable, currentUser, dataLoading],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
