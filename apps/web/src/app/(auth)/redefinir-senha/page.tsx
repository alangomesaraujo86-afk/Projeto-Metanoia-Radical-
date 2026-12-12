import { Suspense } from 'react';
import { ResetPassword } from '@/features/auth/reset-password';

export const metadata = { title: 'Redefinir senha' };

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
