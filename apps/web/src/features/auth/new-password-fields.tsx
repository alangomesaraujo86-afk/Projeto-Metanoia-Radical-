import { Field, Input } from '@/components/ui/field';

export function NewPasswordFields() {
  return (
    <>
      <Field label="Nova senha" hint="Ao menos 10 caracteres.">
        <Input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required />
      </Field>
      <Field label="Repita a senha">
        <Input name="confirmation" type="password" autoComplete="new-password" required />
      </Field>
    </>
  );
}

export function readNewPassword({ password, confirmation }: Record<string, string>): string {
  if (password !== confirmation) throw new Error('As senhas não são iguais.');
  return password!;
}
