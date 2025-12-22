# PRONTO - Marketplace de Servicos

## Overview
PRONTO e um marketplace mobile que conecta clientes com prestadores de servicos no Brasil. O projeto possui uma arquitetura de duas pastas principais:

- **backend/** - API Express.js + PostgreSQL completamente independente e portavel
- **mobile/** - App React Native/Expo para iOS e Android

## Design System
- **Cores principais**: Verde (#4ade80) e Laranja (#ff7a00)
- **Fundo escuro**: #0a1a0f (dark mode nativo)
- **UX**: Inspirada em apps de delivery com fluxo step-by-step
- **Logo**: Integrada em todas as telas (splash, headers, auth)

## Project Structure
```
/
├── backend/              # Backend completo e portavel
│   ├── src/
│   │   ├── index.ts      # Entry point com todas as rotas
│   │   ├── schema.ts     # Drizzle schema (4 modelos)
│   │   └── db.ts         # Conexao com PostgreSQL
│   ├── package.json      # Dependencias do backend
│   ├── tsconfig.json     # Config TypeScript
│   ├── drizzle.config.ts # Config Drizzle
│   └── README.md         # Documentacao
├── mobile/               # App React Native Expo
│   ├── App.js            # Entry point
│   ├── app.json          # Config Expo (splash, icons)
│   ├── assets/           # Logo e imagens
│   │   └── logo.png      # Logo do app
│   └── src/
│       ├── screens/      # Telas do app
│       │   ├── LoginScreen.js
│       │   ├── RegisterScreen.js
│       │   ├── ClientHomeScreen.js
│       │   ├── ProviderHomeScreen.js
│       │   ├── OrdersScreen.js
│       │   └── ProfileScreen.js
│       ├── components/   # Componentes reutilizaveis
│       │   ├── index.js  # Button, Input, Card, etc.
│       │   └── Icon.js   # Icones simples (texto)
│       ├── navigation/   # Navegacao
│       │   └── AppNavigator.js
│       ├── services/     # API service
│       │   └── api.js
│       ├── context/      # Auth context
│       │   └── AuthContext.js
│       └── theme/        # Cores e estilos
│           └── colors.js
├── server/               # Wrapper para Replit (importa backend)
│   └── index.ts          # Import do backend/src/index
└── package.json          # Dependencias root
```

## Database Models
1. **users** - Clientes e prestadores (name, email, password, role)
2. **service_categories** - Categorias de servico
3. **provider_profiles** - Perfis dos prestadores (bio, cidade, preco)
4. **service_requests** - Pedidos de servico com status e codigo

## API Endpoints
### Autenticacao
- `POST /api/auth/register` - Cadastro (name, email, password, role)
- `POST /api/auth/login` - Login

### Categorias
- `GET /api/categories` - Listar categorias

### Prestadores
- `GET /api/providers?category=X&city=Y` - Buscar prestadores
- `GET /api/providers/me` - Meu perfil (prestador)
- `POST /api/providers/me` - Salvar perfil

### Pedidos
- `GET /api/orders` - Listar meus pedidos
- `POST /api/orders` - Criar pedido
- `PATCH /api/orders/:id/aceitar` - Aceitar (gera codigo 4 digitos)
- `PATCH /api/orders/:id/status` - Atualizar status
- `PATCH /api/orders/:id/confirmar` - Confirmar com codigo
- `PATCH /api/orders/:id/pagamento` - Atualizar pagamento

## Fluxo do App Mobile

### Cliente
1. Login/Cadastro com escolha de perfil
2. Tela inicial: Escolher categoria (cards grandes)
3. Informar cidade
4. Ver lista de prestadores
5. Solicitar servico (modal)
6. Acompanhar pedidos
7. Confirmar conclusao com codigo

### Prestador
1. Login/Cadastro com escolha de perfil
2. Configurar perfil (categoria, cidade, bio)
3. Ver pedidos recebidos
4. Aceitar pedido (gera codigo)
5. Mostrar codigo ao cliente
6. Pedido marcado como concluido

## Status de Pedidos
- `solicitado` - Aguardando aceite do prestador
- `aceito` - Prestador aceitou, codigo gerado
- `em_andamento` - Servico em execucao
- `concluido` - Cliente confirmou com codigo
- `cancelado` - Pedido cancelado

## Portabilidade

O backend/ pode ser implantado fora do Replit:
```bash
cd backend
npm install
cp .env.example .env  # Configure DATABASE_URL e JWT_SECRET
npm run db:push
npm run dev
```

O mobile/ pode ser buildado com Expo:
```bash
cd mobile
npm install
# Configurar API_URL em services/api.js
npx expo start
```

## Notas Tecnicas
- Backend: Pure REST API (sem HTML/web frontend)
- Mobile: React Native + Expo (SDK 50)
- Navegacao: React Navigation (bottom tabs)
- Autenticacao: JWT tokens via SecureStore
- Icones: Componente Icon customizado (texto)
