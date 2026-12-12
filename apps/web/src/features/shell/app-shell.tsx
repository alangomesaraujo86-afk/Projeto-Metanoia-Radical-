'use client';

import { useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { LogOut, Menu, X } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Logo } from '@/components/ui/logo';
import { authClient } from '@/lib/auth-client';
import { useSession } from '@/lib/session';
import { ROLE_LABELS } from '@/lib/types';
import { NAVIGATION } from './navigation';

export function AppShell({ children }: { children: ReactNode }) {
  const { me, can } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const queries = useQueryClient();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await authClient.signOut();
    queries.clear();
    router.replace('/entrar');
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Logo size={36} />
            <span className="font-display leading-none font-bold uppercase">
              <span className="block text-lg">RDCL</span>
              <span className="block text-xs tracking-widest text-brand">Inventário</span>
            </span>
          </Link>
          <button type="button" className="p-2 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        <div className={clsx('flex-1 flex-col lg:flex', open ? 'flex' : 'hidden')}>
          <nav className="grid gap-0.5 px-3 py-3" aria-label="Principal">
            {NAVIGATION.filter((item) => can(item.permission)).map(({ href, label, icon: Icon }) => {
              const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
              return (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
                  className={clsx('relative flex items-center gap-3 rounded-md px-3 py-2.5 font-medium transition-colors', active ? 'text-white' : 'text-white/55 hover:text-white')}>
                  {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-md bg-white/9" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  {active && <span className="absolute top-2 bottom-2 left-0 w-0.5 bg-brand" />}
                  <Icon className="relative size-4" aria-hidden />
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-semibold">{me.name}</p>
              <p className="text-xs text-white/50">{ROLE_LABELS[me.role]}</p>
            </div>
            <button type="button" onClick={signOut} className="rounded-md p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Sair">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>
      <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
        {children}
      </motion.main>
    </div>
  );
}
