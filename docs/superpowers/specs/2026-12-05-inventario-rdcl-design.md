# RDCL · Metanoia Radical — Sistema de Gestão de Inventário

Data: 05/12/2026 · Status: aguardando aprovação

## 1. Objetivo

Sistema interno para a equipe da RDCL cadastrar produtos sem foto (camisas, bonés, blusas,
canecas, acessórios, kits), controlar estoque por variação e saber quem fez o quê e quando.

Fora do escopo: loja pública, carrinho, pagamento, pedidos de clientes e upload de imagens.

## 2. Decisões já confirmadas

- Login com e-mail e senha usando Better Auth, com MFA por aplicativo autenticador.
- Convites enviados por e-mail via Resend (chave e domínio serão fornecidos depois).
- Escopo: inventário com entradas e saídas.
- Projeto novo em `rdcl-project`. A loja Flask anexada serve só de referência.
- Não executar o projeto e não criar commits.

## 3. Arquitetura

```
rdcl-project/
  apps/
    web/   Next.js (App Router), Tailwind, Motion
    api/   NestJS, Mongoose, Better Auth, Resend
  .env.example
  pnpm-workspace.yaml
```

- O Next.js repassa `/api/*` para o NestJS, mantendo o cookie de sessão na mesma origem.
- O Better Auth roda dentro do NestJS. Toda autorização é validada na API.
- O MongoDB precisa ser replica set (o Atlas já é), porque movimentações usam transação.

Módulos da API: `auth`, `users`, `invitations`, `catalog`, `inventory`, `audit`,
`dashboard`, `mail`. Cada um com controller, service, schemas e DTOs próprios.

## 4. Acesso e segurança

| Perfil | Pode |
|---|---|
| Administrador | Tudo, incluindo usuários, convites e auditoria |
| Estoquista | Catálogo e movimentações |
| Consulta | Somente leitura de catálogo, estoque e dashboard |

- Não existe cadastro público.
- O primeiro administrador é criado por um script (`seed:admin`) com dados do `.env`.
- Convite: nome, e-mail e perfil. Link de uso único, válido por 72 horas, com token
  guardado apenas como hash. Pode ser reenviado ou revogado. Se o Resend não estiver
  configurado ou falhar, o administrador copia o link na tela.
- MFA (TOTP com QR Code e códigos de backup) **obrigatório para todos**: sem ativar,
  o usuário não acessa o sistema.
- Redefinição de senha por e-mail (também via Resend).
- Limite de tentativas de login, cabeçalhos de segurança e validação de toda entrada.
- Usuário desativado perde as sessões. O último administrador ativo não pode ser removido.

## 5. Catálogo

- **Tipo de produto** (cadastrável): define a grade. Iniciais: Camiseta (PP a XGG),
  Infantil (2 a 14), Blusa/Moletom (P a XGG), Calça (36 a 48), Boné (Único),
  Caneca (volume), Acessório e Kit (Único).
- **Produto:** nome, código, tipo, coleção, descrição, preço de custo, preço de venda,
  preço promocional opcional, situação (ativo ou arquivado).
- **Variação:** tamanho, cor, SKU único, quantidade e estoque mínimo.
- Produto com histórico nunca é apagado, apenas arquivado.
- Script opcional (`seed:catalog`) com os produtos e preços da home da rdcl.com.br,
  todos com estoque zero.

## 6. Estoque

| Movimentação | Efeito |
|---|---|
| Entrada (compra ou produção) | soma |
| Saída por venda | subtrai e registra o valor vendido |
| Saída por brinde ou doação | subtrai |
| Perda ou avaria | subtrai |
| Devolução | soma |
| Ajuste de contagem | define a quantidade contada |

- A quantidade só muda por movimentação, inclusive o estoque inicial.
- Estoque nunca fica negativo, mesmo com duas pessoas lançando ao mesmo tempo.
- Movimentação não é editada nem apagada. Erro se corrige com **estorno**.
- Cada registro guarda saldo anterior, saldo novo, valor unitário, motivo, autor e data.

## 7. Histórico (auditoria)

Registro somente de inclusão para: login, falha de login, logout, MFA, troca de senha,
convites, alterações de usuários e perfis, cadastro e edição de produtos (com valor antes
e depois, incluindo preços), movimentações e exportações. Tela com filtros por período,
pessoa e tipo de ação, e linha do tempo dentro de cada produto.

## 8. Telas

- Entrar, verificar código MFA, ativar MFA, aceitar convite, recuperar senha.
- **Visão geral:** unidades em estoque, valor a custo e a venda, vendas no período,
  estoque baixo, movimentações por dia, mais vendidos.
- **Catálogo:** lista com busca e filtros, cadastro e edição, detalhe com grade e histórico.
- **Estoque:** posição por variação e lançamento de movimentações.
- **Movimentações:** extrato com filtros, estorno e exportação CSV.
- **Equipe:** usuários e convites.
- **Auditoria** e **Minha conta** (senha, MFA, sessões abertas).

## 9. Visual

- Base na identidade Metanoia: preto, vermelho `#E11418` e neutros quentes, com o logo do coração.
- Interface densa e legível, de ferramenta de trabalho: tabelas boas, tipografia consistente,
  poucos cartões, sem gradientes decorativos.
- Motion para transições de página, painéis laterais, listas e retorno de ações,
  respeitando "reduzir movimento".
- Componentes do Magic UI e padrões do 21st.dev usados pontualmente (contadores,
  tela de entrada), com o código copiado para o projeto.
- Interface em português, responsiva para celular.

## 10. Variáveis de ambiente (`.env.example`)

`MONGODB_URI`, `BETTER_AUTH_SECRET`, `WEB_URL`, `API_URL`, `API_PORT`,
`RESEND_API_KEY`, `MAIL_FROM`, `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.

## 11. Verificação

Posso instalar as dependências, checar tipos e rodar testes unitários das regras de estoque,
permissões e convites. **Não** vou subir servidores, conectar em banco, rodar scripts de
carga, enviar e-mails nem criar commits. O README trará o passo a passo para a execução manual.
