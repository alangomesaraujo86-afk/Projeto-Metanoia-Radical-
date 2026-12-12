export interface Email {
  subject: string;
  html: string;
  text: string;
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function layout(subject: string, paragraphs: string[], action: { label: string; url: string }, footnote: string): Email {
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px;line-height:1.55">${escapeHtml(p)}</p>`).join('');
  const html = `<div style="background:#f4f2ee;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#141211">
  <div style="max-width:480px;margin:0 auto;background:#fff;border-top:4px solid #e11418;padding:28px">
    <p style="margin:0 0 22px;font-weight:700;letter-spacing:.08em;font-size:12px">RDCL · METANOIA RADICAL</p>
    ${body}
    <p style="margin:24px 0"><a href="${escapeHtml(action.url)}" style="background:#e11418;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:700;display:inline-block">${escapeHtml(action.label)}</a></p>
    <p style="margin:0;font-size:12px;color:#6d6761;line-height:1.5">${escapeHtml(footnote)}</p>
    <p style="margin:14px 0 0;font-size:11px;color:#6d6761;word-break:break-all">${escapeHtml(action.url)}</p>
  </div>
</div>`;
  return { subject, html, text: [...paragraphs, `${action.label}: ${action.url}`, footnote].join('\n\n') };
}

export function invitationEmail(input: { name: string; invitedBy: string; role: string; url: string; hours: number }): Email {
  return layout(
    'Seu acesso ao inventário da RDCL',
    [`Olá, ${input.name}.`, `${input.invitedBy} convidou você para o sistema de inventário com o perfil ${input.role}.`],
    { label: 'Criar minha senha', url: input.url },
    `O link vale por ${input.hours} horas e só pode ser usado uma vez.`,
  );
}

export function passwordResetEmail(input: { name: string; url: string }): Email {
  return layout(
    'Redefinição de senha',
    [`Olá, ${input.name}.`, 'Recebemos um pedido para redefinir a sua senha.'],
    { label: 'Definir nova senha', url: input.url },
    'Se não foi você, ignore este e-mail. Sua senha continua a mesma.',
  );
}
