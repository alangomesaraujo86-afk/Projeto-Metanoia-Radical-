'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

/** Mutação que avisa o resultado e recarrega os dados da tela. */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  options: { success?: string; onDone?: (output: Output) => void } = {},
) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async (output) => {
      if (options.success) toast.success(options.success);
      options.onDone?.(output);
      await queries.invalidateQueries();
    },
  });
}
