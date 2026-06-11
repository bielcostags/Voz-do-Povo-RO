# Voz do POVO - RO

Plataforma web cidadã para moradores de **Porto Velho - Rondônia** registrarem, acompanharem e apoiarem denúncias de problemas urbanos.

## Stack

| Camada | Tecnologias |
|--------|-------------|
| Frontend | Next.js 15+, TypeScript, TailwindCSS, Shadcn/UI, Zustand, React Hook Form, Zod, Framer Motion, Recharts, React Leaflet |
| Backend | NestJS, Prisma, PostgreSQL, JWT, Cloudinary |
| Infra | Docker Compose, GitHub Actions |

## Estrutura

```
voz-do-povo-ro/
├── backend/          # API REST NestJS
├── frontend/         # App Next.js
├── docker-compose.yml
├── docker-compose.dev.yml
├── docker-compose.prod.yml
└── scripts/backup.sh
```

## Início rápido (desenvolvimento)

### 1. Banco de dados

```bash
docker compose -f docker-compose.dev.yml up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

API: `http://localhost:3001/api`  
Health: `http://localhost:3001/api/health`

**Admin padrão (seed):**
- E-mail: `admin@vozdopovo.ro.gov.br`
- Senha: `admin123`

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App: `http://localhost:3000`

## Produção

```bash
cp backend/.env.example backend/.env   # configure secrets
docker compose up -d --build
```

## Funcionalidades

- Timeline pública com scroll infinito e filtros
- Registro de denúncias com fotos e mapa (OpenStreetMap)
- Sistema de apoios e comentários
- Painel administrativo com métricas e gráficos
- Ranking de bairros e painel de transparência
- Autenticação JWT + refresh token
- Notificações, auditoria e detecção de duplicatas
- Tema claro/escuro, PWA, SEO

## Variáveis de ambiente

Veja `backend/.env.example` e `frontend/.env.example`.

Para upload em produção, configure credenciais do **Cloudinary**.

## Backup

```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

## Licença

Projeto desenvolvido para fins cívicos em Porto Velho - RO.
