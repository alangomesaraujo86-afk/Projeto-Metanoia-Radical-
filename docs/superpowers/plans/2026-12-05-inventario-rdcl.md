# Inventário RDCL — Plano de implementação

> Execução nativa (inline) com `superpowers:executing-plans`. **Sem commits e sem subir o projeto** (pedido do dono).

**Goal:** sistema interno de inventário com convites, MFA obrigatório, catálogo, estoque e auditoria.

**Architecture:** monorepo pnpm. NestJS (ESM) expõe `/api`; Better Auth é montado em `/api/auth`. Next.js repassa `/api/*`.

**Tech Stack:** Next 16, React 19, Tailwind 4, Motion, NestJS 12, Mongoose 9, Better Auth 1.7, Resend, Zod 4, Vitest, TypeScript 5.9.

**Spec:** `docs/superpowers/specs/2026-12-05-inventario-rdcl-design.md`

## Global Constraints

- Perfis: `admin`, `stock`, `viewer`. MFA obrigatório. Sem cadastro público.
- Dinheiro em centavos inteiros. Convite expira em 72 h e guarda só o hash SHA-256.
- Estoque só muda por movimentação, em transação; nunca negativo.
- Interface em português. Um `.env` na raiz; entregamos só `.env.example`.
- Autor TypeScript estrito, arquivos pequenos, um motivo para mudar por arquivo.

## Review Focus

1. Duas saídas simultâneas da mesma variação: a segunda falha se não houver saldo (filtro atômico).
2. Estornar um estorno, ou estornar duas vezes: recusado.
3. Remover/rebaixar o último administrador ativo, ou a si mesmo: recusado.
4. Convite expirado, revogado ou já usado: recusado sem revelar dados.
5. CSV com texto começando em `=`, `+`, `-`, `@`: neutralizado.

## Tasks

### 1. Base do monorepo e domínio puro (TDD)
- `package.json`, `pnpm-workspace.yaml`, `.env.example`, `.gitignore`, `apps/api` (config, `env.ts`).
- `auth/permissions.ts`: `can(role: Role, permission: Permission): boolean`
- `inventory/stock-rules.ts`: `resolveDelta(type: MovementType, quantity: number, current: number): number` (lança `StockRuleError`); `assertReversible(m: {type; reversedBy?}): void`
- `users/team-rules.ts`: `assertTeamChange(input: {actorId; target; next; activeAdmins}): void`
- `invitations/invitation-token.ts`: `createInvitationToken()`, `hashToken(t)`, `invitationState(inv, now): 'valid'|'expired'|'revoked'|'accepted'`
- `common/csv.ts`: `toCsv(header: string[], rows: (string|number)[][]): string`
- `common/diff.ts`: `diffFields(before, after, fields): Change[]`
- Testes `*.spec.ts` ao lado de cada arquivo, cobrindo o Review Focus 2 a 5. `pnpm test` passa.

### 2. Auth, equipe, convites, auditoria, e-mail
- `database`, `audit` (append-only, `record(entry, session?)`), `mail` (Resend; retorna `{sent:boolean}`).
- `auth/auth.factory.ts` (twoFactor, additionalFields `role`/`active`, rate limit, hooks de auditoria), guards globais (sessão, ativo, MFA, permissão, origem).
- `users` (listar, alterar perfil/situação, resetar MFA), `invitations` (criar, reenviar, revogar, consultar e aceitar público), `me`.
- `scripts/seed-admin.ts`.

### 3. Catálogo, estoque, dashboard
- `catalog` (tipos, produtos, variações), `inventory` (movimentar, estornar, listar, CSV), `dashboard`.
- `scripts/seed-catalog.ts`. `tsc --noEmit` e `nest build` passam.

### 4. Web: base e acesso
- Tema, primitivos de UI, cliente de API e auth; telas entrar, MFA (verificar/ativar), convite, recuperar e redefinir senha.

### 5. Web: gestão
- Shell com navegação; visão geral, catálogo, produto, estoque, movimentações, equipe, auditoria, conta.
- `tsc --noEmit` e `next build` passam.

### 6. Verificação e README
- Instalação, testes, tipos, builds; README com execução manual.
