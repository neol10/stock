# NEO STOCK - Sistema Integrado de Gestão e Inteligência de Estoque (AV2)

Sistema completo (Fullstack) de controle e gestão de estoque desenvolvido com arquitetura MVC no backend, interface moderna e responsiva no frontend (React + Tailwind CSS 4.3.0), autenticação JWT, controle de perfis de acesso (RBAC), transações atômicas de movimentação e banco de dados PostgreSQL hospedado no Neon.

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** (v24+) & **Express** (v5)
- **Prisma ORM & @prisma/client** (Versão fixada: `7.10.0`)
- **@prisma/adapter-pg** & **pg** (Driver nativo de alto desempenho para Neon PostgreSQL)
- **PostgreSQL 18** (Hospedado no Neon)
- **JWT (jsonwebtoken)** para autenticação stateless
- **bcrypt** para hashing seguro de senhas com salt
- **CORS** para compartilhamento de recursos entre origens

### Frontend
- **React** (v18)
- **Vite** (v6)
- **Tailwind CSS** (Versão fixada exatamente em `4.3.0`, sem `^` ou `~`)
- **@tailwindcss/vite** (`4.3.0`)
- **Lucide React** (Ícones modernos para dashboards de estoque)
- **React Router DOM** (v6) com proteção de rotas por perfis (RBAC)

---

## 🎨 Design do Frontend

- **Tema Escuro Profissional**: Base em preto e grafite profundo (`#080c14`), vidro/glassmorphism com bordas sutis.
- **Acentos Modernos**: Ciano (`#06b6d4`), Roxo/Violeta (`#8b5cf6`, `#a855f7`) e alertas em âmbar/esmeralda/rosa.
- **Estrutura**:
  - **Sidebar Lateral**: Navegação completa, perfil do usuário autenticado com badge de acesso e botão de logout.
  - **Header Superior**: Status em tempo real da conexão com a API, atalhos rápidos e perfil resumido.
  - **Responsividade**: Totalmente adaptável para dispositivos móveis com drawer off-canvas.

---

## 📂 Arquitetura do Projeto

```
stock/
├── .env                  # Configuração do backend (Neon DATABASE_URL e DIRECT_URL)
├── .env.example          # Modelo de configuração do backend
├── package.json          # Scripts e dependências do backend
├── prisma7.config.ts     # Configuração Prisma 7 com migrations via DIRECT_URL
├── prisma/
│   ├── schema.prisma     # Models: User, Category, Product, Movement
│   ├── seed.js           # População inicial (Admin, Operador, Categorias, Produtos)
│   └── migrations/       # Migrations SQL versionadas
├── src/                  # Backend MVC
│   ├── app.js            # Express app
│   ├── server.js         # Bootstrap do servidor HTTP
│   ├── config/           # Conexão database PrismaPg e env
│   ├── controllers/      # Auth, User, Category, Product, Movement, Dashboard
│   ├── services/         # Regras de negócio e transações atômicas
│   ├── middlewares/      # JWT, RBAC, validação e error handler centralizado
│   ├── validators/       # Validação de dados de entrada
│   └── routes/           # Mapeamento RESTful de endpoints
├── frontend/             # Frontend React + Tailwind CSS 4.3.0
│   ├── .env              # Variáveis de ambiente do frontend (VITE_API_URL)
│   ├── .env.example      # Exemplo de configuração do frontend
│   ├── package.json      # Dependências frontend (Tailwind CSS 4.3.0 fixado)
│   ├── vite.config.js    # Configuração Vite com plugin Tailwind v4
│   ├── index.html        # HTML raiz com tema dark
│   └── src/
│       ├── App.jsx       # Rotas públicas e protegidas
│       ├── main.jsx      # Ponto de entrada React
│       ├── index.css     # Diretivas Tailwind v4 e estilos glassmorphism
│       ├── contexts/     # AuthContext (sessão e RBAC) e ToastContext (notificações)
│       ├── services/     # Clientes de API (auth, product, category, movement, dashboard, user)
│       ├── components/   # Sidebar, Header, Layout, ProtectedRoute, Modal, EmptyState, etc.
│       └── pages/        # Login, Register, Dashboard, Products, Categories, Movements, Alerts, Users
└── tests/                # Testes automatizados do sistema
    ├── test-runner.js    # Testes unitários e de integração HTTP
    ├── test-connection.js# Verificação de conectividade com Neon
    └── final-validation.js# Validação completa das 7 etapas no banco real
```

---

## 🚀 Como Executar o Projeto

### 1. Iniciar o Backend
Na raiz do projeto (`stock`):
```bash
# Instala dependências do backend (caso ainda não tenha feito)
npm install

# Aplica migrações e executa a carga inicial no banco Neon
npm run prisma:deploy
npm run prisma:seed

# Inicia o servidor backend (porta 3000)
npm run dev
```

### 2. Iniciar o Frontend
Em um novo terminal, na pasta raiz:
```bash
# Inicia o servidor de desenvolvimento do frontend (porta 5173)
npm run frontend:dev

# Ou diretamente na pasta frontend:
cd frontend
npm run dev
```

Abra seu navegador em: **`http://localhost:5173`**

---

## 🔑 Credenciais Padrão para Testes (Seed Neon)

O sistema possui botões de preenchimento rápido na tela de login para agilizar a avaliação acadêmica:

| Perfil | E-mail | Senha | Permissões |
|---|---|---|---|
| **ADMIN** | `admin@neostock.com` | `admin123` | Acesso total: gerencia usuários, produtos, categorias, movimentações e painel |
| **EMPLOYEE** | `operador@neostock.com` | `user123` | Consulta catálogo, registra movimentações (entradas/saídas) e visualiza alertas |

---

## 🧪 Testes Automatizados

Para executar os testes de validação das regras de negócio, criptografia e endpoints HTTP:
```bash
npm test
```
- **22 testes automatizados** cobrindo autenticação, restrição de perfis, transações de estoque e integridade referencial.
