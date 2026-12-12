import type { ReactNode } from 'react';
import { DotPattern } from '@/components/motion/dot-pattern';
import { Logo } from '@/components/ui/logo';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <DotPattern className="text-white/10 [mask-image:radial-gradient(70%_60%_at_20%_90%,black,transparent)]" />
        <div className="relative flex items-center gap-3">
          <Logo size={44} />
          <span className="font-display text-xl font-bold tracking-wide uppercase">RDCL <span className="text-brand">Metanoia Radical</span></span>
        </div>
        <div className="relative">
          <p className="font-display text-6xl leading-[0.95] font-bold uppercase">Cada peça<br />no seu lugar.</p>
          <div className="mt-6 h-1 w-16 bg-brand" />
          <p className="mt-6 max-w-sm text-white/65">Catálogo, estoque e histórico da coleção em um só lugar, para a equipe que veste o propósito.</p>
        </div>
        <p className="relative text-xs text-white/40">Acesso restrito à equipe convidada.</p>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo size={52} /></div>
          {children}
        </div>
      </main>
    </div>
  );
}
