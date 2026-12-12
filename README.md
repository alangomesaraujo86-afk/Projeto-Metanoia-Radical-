# RDCL · Metanoia Radical — Inventário

Sistema interno de gestão de inventário: catálogo sem fotos, estoque por variação,
equipe com convites, verificação em duas etapas e histórico completo.

| Pasta | Conteúdo |
|---|---|
| `apps/web` | Next.js, Tailwind, Motion |
| `apps/api` | NestJS, MongoDB (Mongoose), Better Auth, Resend |
| `docs/superpowers` | Especificação e plano |

## Primeira execução

Requisitos: Node 22.12 ou mais novo, pnpm e um MongoDB em **replica set** (o Atlas já é).

1. Instale as dependências:

```bash
pnpm install
```

2. Crie o `.env` na raiz e preencha:

```bash
cp .env.example .env
```

| Variável | Para quê |
|---|---|
| `MONGODB_URI` | URL do banco, incluindo o nome do banco no final |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `WEB_URL` | Endereço do site, exatamente como aparece no navegador |
| `API_URL`, `API_PORT` | Onde a API responde |
| `RESEND_API_KEY`, `MAIL_FROM` | E-mails; o remetente precisa ser de um domínio verificado no Resend |
| `SEED_ADMIN_*` | Primeiro administrador (senha com 10+ caracteres) |

3. Crie o primeiro administrador:

```bash
pnpm seed:admin
```

4. Opcional: importe os produtos e preços da home da rdcl.com.br (estoque e custo zerados):

```bash
pnpm seed:catalog
```

5. Suba os dois projetos:

```bash
pnpm dev
```

Abra http://localhost:3000. No primeiro acesso o sistema pede a ativação do MFA.

## Sem Resend configurado

Os convites continuam funcionando: a tela mostra o link para copiar. Já a
redefinição de senha por e-mail só funciona com o Resend.

## Perfis

| Perfil | Pode |
|---|---|
| Administrador | Tudo, incluindo equipe e auditoria |
| Estoquista | Catálogo e movimentações |
| Consulta | Somente leitura |

## Recuperar o acesso de administrador

Se o único administrador perder o celular e os códigos de backup, informe o e-mail
dele em `SEED_ADMIN_EMAIL` e rode `pnpm seed:admin`. A conta volta como
administradora e ativa o MFA de novo (a senha não muda).

## Verificação

```bash
pnpm test
```

```bash
pnpm typecheck
```

```bash
pnpm build
```

## Em produção

Use HTTPS e defina `WEB_URL` com o endereço público. A API deve ficar atrás do
frontend (rede privada), pois o navegador só fala com o Next.js.
