'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function AuthStep({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
      <h1 className="text-4xl leading-none font-bold uppercase">{title}</h1>
      {description && <p className="mt-3 text-muted">{description}</p>}
      <div className="mt-8">{children}</div>
    </motion.div>
  );
}
