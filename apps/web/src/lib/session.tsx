'use client';

import { useQuery } from '@tanstack/react-query';
import { createContext, useContext } from 'react';
import { api } from './api';
import type { Me, Permission } from './types';

export const useMeQuery = () => useQuery({ queryKey: ['me'], queryFn: () => api.get<Me>('/me') });

export const SessionContext = createContext<Me | null>(null);

export function useSession() {
  const me = useContext(SessionContext);
  if (!me) throw new Error('useSession fora da área autenticada');
  return { me, can: (permission: Permission) => me.permissions.includes(permission) };
}
