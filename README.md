# RDCL Inventário | Metanoia Radical

## 📋 Sobre o projeto

O RDCL Inventário é um sistema web desenvolvido como Projeto de
Extensão 2026 do curso de Gestão da Tecnologia da Informação
da UniFECAF, em parceria com a comunidade Metanoia Radical.

O sistema tem como objetivo centralizar, automatizar e facilitar
a gestão de estoque da RDCL, proporcionando maior organização,
segurança, rastreabilidade e eficiência operacional.

## 🎯 Objetivos

- Automatizar o controle de estoque.
- Centralizar as informações dos produtos.
- Gerenciar entradas, saídas e devoluções.
- Reduzir riscos de erros operacionais.
- Acompanhar indicadores financeiros e gerenciais.
- Garantir segurança e controle de acesso.
- Auxiliar na tomada de decisões.

## 🚀 Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Next.js | Frontend |
| React | Interfaces interativas |
| NestJS | Backend e API REST |
| TypeScript | Linguagem de programação |
| Node.js | Ambiente de execução |
| MongoDB | Banco de dados NoSQL |
| Mongoose | Modelagem de dados |
| Tailwind CSS | Estilização das interfaces |
| Better Auth | Autenticação de usuários |
| Microsoft Authenticator | Verificação em duas etapas via TOTP |
| Resend | Envio de e-mails |
| Motion | Animações |
| pnpm | Gerenciamento de dependências |
| Git e GitHub | Versionamento de código |
| Visual Studio Code | Ambiente de desenvolvimento |

## ⚙️ Funcionalidades

### Dashboard gerencial

- Quantidade de produtos em estoque.
- Valor de custo do estoque.
- Valor potencial de venda.
- Indicadores de vendas.
- Gráficos de entradas e saídas.
- Alertas de necessidade de reposição.

### Catálogo de produtos

- Cadastro e edição de produtos.
- Gerenciamento de categorias.
- Controle por tamanho e cor.
- Identificação por SKU.
- Preço de custo, venda e promoção.
- Controle de estoque mínimo.

### Movimentações de estoque

- Entradas de produtos.
- Registro de vendas.
- Devoluções.
- Perdas e avarias.
- Doações e brindes.
- Ajustes de inventário.
- Estorno de movimentações.
- Exportação de relatórios em CSV.

### Segurança da informação

- Autenticação por e-mail e senha.
- Autenticação multifator (MFA).
- Compatibilidade com Microsoft Authenticator.
- Controle de acesso por perfil (RBAC).
- Gerenciamento de sessões.
- Recuperação de senha.
- Gerenciamento de convites.
- Histórico de auditoria.

## 👥 Perfis de acesso

| Perfil | Permissões |
|---|---|
| Administrador | Acesso completo, equipe e auditoria |
| Estoquista | Cadastro e movimentações de estoque |
| Consulta | Visualização de informações |

## 🏗️ Arquitetura do sistema

```mermaid
flowchart TD
    A[Usuario] --> B[Frontend - Next.js e React]
    B --> C[Backend - NestJS e API REST]
    C --> D[(MongoDB)]
    C --> E[Better Auth]
    E --> F[Autenticacao MFA - TOTP]
    C --> G[Resend - E-mails]
```

## 📂 Estrutura do projeto

```text
rdcl-project/
├── apps/
│   ├── api/
│   └── web/
├── docs/
│   ├── evidencias/
│   │   ├── desenvolvimento/
│   │   ├── seguranca/
│   │   ├── sistema/
│   │   └── README.md
│   └── superpowers/
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
└── README.md
```

## 📸 Evidências do projeto

As imagens abaixo documentam as interfaces e a estrutura
técnica do sistema.

### Tela de login

![Tela de login](docs/evidencias/sistema/slide-19-login.png)

### Autenticação em duas etapas

![Autenticação MFA](docs/evidencias/seguranca/slide-20-verificacao-mfa.png)

### Gerenciamento de categorias e tamanhos

![Tipos e grades](docs/evidencias/sistema/slide-24-tipos-e-grades.png)

### Cadastro de produtos

![Cadastro de produtos](docs/evidencias/sistema/slide-25-novo-produto-parte-1.png)

![Complemento do cadastro](docs/evidencias/sistema/slide-26-novo-produto-parte-2.png)

### Desenvolvimento no Visual Studio Code

![Código-fonte](docs/evidencias/desenvolvimento/slide-33-estrutura-vscode-1.png)

![Estrutura do projeto](docs/evidencias/desenvolvimento/slide-33-estrutura-vscode-2.png)

[Consultar todas as evidências](docs/evidencias/)

As capturas são registros técnicos e demonstrativos do projeto,
não constituindo comprovação de resultados em produção.

## 💻 Como executar o projeto

### Pré-requisitos

- Node.js 22.12 ou superior.
- pnpm.
- Git.
- MongoDB configurado como replica set ou MongoDB Atlas.
- Visual Studio Code (opcional).

### 1. Clonar o repositório

```bash
git clone https://github.com/alangomesaraujo86-afk/Projeto-Metanoia-Radical-.git
cd Projeto-Metanoia-Radical-
```

### 2. Instalar as dependências

```bash
pnpm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto e configure
as seguintes variáveis:

| Variável | Finalidade |
|---|---|
| MONGODB_URI | Conexão com o banco de dados |
| BETTER_AUTH_SECRET | Chave secreta de autenticação |
| WEB_URL | Endereço do frontend |
| API_URL | Endereço do backend |
| API_PORT | Porta da API |
| RESEND_API_KEY | Chave do serviço de e-mail |
| MAIL_FROM | Remetente de e-mails |
| SEED_ADMIN_* | Dados do primeiro administrador |

As credenciais devem ser configuradas localmente e nunca
publicadas no GitHub.

### 4. Criar o primeiro administrador

```bash
pnpm seed:admin
```

### 5. Importar o catálogo inicial (opcional)

```bash
pnpm seed:catalog
```

O catálogo inicial é importado com estoque e custo zerados.

### 6. Executar o sistema

```bash
pnpm dev
```

Frontend: http://localhost:3000

Backend: http://localhost:3333

A porta do backend deve corresponder à configuração do .env.

No primeiro acesso, o sistema solicita a configuração
da autenticação multifator.

## 🧪 Testes e qualidade de software

Executar os testes automatizados:

```bash
pnpm test
```

Verificar a tipagem do código:

```bash
pnpm typecheck
```

Compilar o projeto:

```bash
pnpm build
```

## 🔒 Boas práticas de segurança

- Não compartilhar arquivos .env.
- Não publicar senhas ou chaves de API.
- Utilizar autenticação multifator.
- Revisar periodicamente as permissões dos usuários.
- Realizar backups do banco de dados.
- Utilizar HTTPS em ambientes de produção.
- Manter a API atrás do frontend em rede privada.
- Revisar dados pessoais antes de publicar evidências.

## 🌎 Objetivos de Desenvolvimento Sustentável

O projeto está relacionado aos seguintes ODS:

- ODS 4 — Educação de Qualidade.
- ODS 9 — Indústria, Inovação e Infraestrutura.
- ODS 12 — Consumo e Produção Responsáveis.

## 📊 Benefícios para a comunidade

- Maior organização dos produtos.
- Redução de processos manuais.
- Melhor acompanhamento das movimentações.
- Planejamento de reposição de estoque.
- Maior segurança das informações.
- Rastreabilidade das operações.
- Autonomia da equipe responsável.
- Apoio à tomada de decisões.

Os benefícios operacionais deverão ser acompanhados
durante a utilização do sistema pela comunidade.

## 🎓 Informações acadêmicas

| Informação | Descrição |
|---|---|
| Instituição | UniFECAF |
| Curso | Gestão da Tecnologia da Informação |
| Modalidade | Projeto de Extensão |
| Ano | 2026 |
| Comunidade | Metanoia Radical |
| Projeto | RDCL Inventário |
| Temática | Dados, Inteligência e Tomada de Decisão Social |

## 👨‍💻 Integrantes

- Alan Gomes
- Kaique Gonçalves
- Kawã Oliveira
- Marcos Douglas
- Luan Gonçalves

## 📝 Conclusão

O RDCL Inventário foi desenvolvido para melhorar o controle
e a gestão de estoque da Metanoia Radical por meio da
automação de processos, centralização das informações,
indicadores gerenciais e mecanismos de segurança.

A solução contribui para uma gestão mais organizada,
eficiente, estratégica e sustentável, permitindo sua
utilização contínua e futuras melhorias.

---

Desenvolvido pelos alunos de Gestão da Tecnologia da
Informação — UniFECAF | Projeto de Extensão 2026.
