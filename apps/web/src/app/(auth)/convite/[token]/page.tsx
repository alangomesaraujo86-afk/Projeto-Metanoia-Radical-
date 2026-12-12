import { AcceptInvitation } from '@/features/auth/accept-invitation';

export const metadata = { title: 'Convite' };

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AcceptInvitation token={token} />;
}
