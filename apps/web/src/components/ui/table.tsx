import { clsx } from 'clsx';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  align?: 'right';
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  empty: string;
  error?: Error | null;
}

export function DataTable<T>({ columns, rows, rowKey, empty, error }: Props<T>) {
  const message = error ? error.message : !rows ? 'Carregando…' : rows.length === 0 ? empty : null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th key={column.header} scope="col" className={clsx('px-5 py-2.5 text-xs font-semibold whitespace-nowrap text-muted', column.align && 'text-right')}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {message ? (
            <tr>
              <td colSpan={columns.length} className="px-5 py-12 text-center text-muted" role={error ? 'alert' : 'status'}>{message}</td>
            </tr>
          ) : (
            rows!.map((row, index) => (
              <motion.tr
                key={rowKey(row)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 12) * 0.02 }}
                className="border-b border-line/70 last:border-0 hover:bg-paper/70"
              >
                {columns.map((column) => (
                  <td key={column.header} className={clsx('px-5 py-3 align-middle', column.align && 'text-right tabular-nums')}>{column.cell(row)}</td>
                ))}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
