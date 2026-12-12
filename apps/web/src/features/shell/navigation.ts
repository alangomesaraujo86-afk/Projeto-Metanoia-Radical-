import { ArrowLeftRight, Boxes, History, LayoutDashboard, Shirt, UserRound, Users } from 'lucide-react';
import type { Permission } from '@/lib/types';

export const NAVIGATION: { href: string; label: string; icon: typeof Boxes; permission: Permission }[] = [
  { href: '/', label: 'Visão geral', icon: LayoutDashboard, permission: 'read' },
  { href: '/catalogo', label: 'Catálogo', icon: Shirt, permission: 'read' },
  { href: '/estoque', label: 'Estoque', icon: Boxes, permission: 'read' },
  { href: '/movimentacoes', label: 'Movimentações', icon: ArrowLeftRight, permission: 'read' },
  { href: '/equipe', label: 'Equipe', icon: Users, permission: 'team:manage' },
  { href: '/auditoria', label: 'Auditoria', icon: History, permission: 'audit:read' },
  { href: '/conta', label: 'Minha conta', icon: UserRound, permission: 'read' },
];
