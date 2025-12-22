# PRONTÔ Backend

Backend API para o aplicativo PRONTÔ - marketplace de servicos.

## Requisitos

- Node.js 18+
- PostgreSQL

## Instalacao

```bash
cd backend
npm install
```

## Configuracao

Copie o arquivo `.env.example` para `.env` e configure as variaveis:

```bash
cp .env.example .env
```

Edite o arquivo `.env`:

```
DATABASE_URL=postgresql://usuario:senha@localhost:5432/pronto
JWT_SECRET=sua_chave_secreta_aqui
PORT=5000
```

## Banco de dados

Para criar/atualizar as tabelas:

```bash
npm run db:push
```

## Executando

Desenvolvimento:
```bash
npm run dev
```

Producao:
```bash
npm run build
npm start
```

## Endpoints

### Autenticacao
- `POST /api/auth/register` - Criar conta
- `POST /api/auth/login` - Login

### Categorias
- `GET /api/categories` - Listar categorias

### Prestadores
- `GET /api/providers?category=...&city=...` - Buscar prestadores
- `GET /api/providers/me` - Meu perfil (prestador)
- `POST /api/providers/me` - Salvar perfil (prestador)

### Pedidos
- `GET /api/orders` - Listar meus pedidos
- `POST /api/orders` - Criar pedido (cliente)
- `PATCH /api/orders/:id/aceitar` - Aceitar pedido (prestador)
- `PATCH /api/orders/:id/status` - Atualizar status (prestador)
- `PATCH /api/orders/:id/confirmar` - Confirmar conclusao (cliente)
- `PATCH /api/orders/:id/pagamento` - Atualizar pagamento (prestador)

## Fluxo do app

1. Cliente/Prestador se cadastra
2. Cliente busca prestadores por categoria e cidade
3. Cliente cria pedido
4. Prestador aceita pedido (codigo de conclusao e gerado)
5. Prestador realiza o servico e informa o codigo ao cliente
6. Cliente confirma conclusao com o codigo
7. Servico marcado como concluido
