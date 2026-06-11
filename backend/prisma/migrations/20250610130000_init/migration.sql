-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "DenunciaStatus" AS ENUM ('PENDENTE', 'EM_ANALISE', 'APROVADA', 'REJEITADA', 'RESOLVIDA');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('LOGIN', 'DELETE', 'STATUS_CHANGE', 'APPROVAL', 'REJECTION', 'UPDATE', 'CREATE');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('DENUNCIA_APROVADA', 'RESPOSTA_ADMIN', 'DENUNCIA_RESOLVIDA', 'COMENTARIO_RECEBIDO', 'APOIO_RECEBIDO');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "blocked" BOOLEAN NOT NULL DEFAULT false,
    "resetToken" TEXT,
    "resetTokenExpiry" TIMESTAMP(3),
    "refreshToken" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descricao" TEXT,
    "icone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "denuncias" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT,
    "descricao" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "endereco" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "anonima" BOOLEAN NOT NULL DEFAULT false,
    "status" "DenunciaStatus" NOT NULL DEFAULT 'PENDENTE',
    "categoriaId" TEXT NOT NULL,
    "autorId" TEXT,
    "duplicateOf" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "denuncias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "denuncia_status_historico" (
    "id" TEXT NOT NULL,
    "denunciaId" TEXT NOT NULL,
    "status" "DenunciaStatus" NOT NULL,
    "observacao" TEXT,
    "alteradoPor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "denuncia_status_historico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anexos" (
    "id" TEXT NOT NULL,
    "denunciaId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "anexos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comentarios" (
    "id" TEXT NOT NULL,
    "denunciaId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "comentarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apoios" (
    "id" TEXT NOT NULL,
    "denunciaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "apoios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificacoes" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "denunciaId" TEXT,
    "tipo" "NotificationType" NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "notificacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auditorias" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT,
    "acao" "AuditAction" NOT NULL,
    "entidade" TEXT NOT NULL,
    "entidadeId" TEXT,
    "detalhes" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditorias_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_deletedAt_idx" ON "users"("deletedAt");
CREATE INDEX "users_role_idx" ON "users"("role");

CREATE UNIQUE INDEX "categorias_nome_key" ON "categorias"("nome");
CREATE UNIQUE INDEX "categorias_slug_key" ON "categorias"("slug");
CREATE INDEX "categorias_slug_idx" ON "categorias"("slug");
CREATE INDEX "categorias_deletedAt_idx" ON "categorias"("deletedAt");

CREATE UNIQUE INDEX "denuncias_slug_key" ON "denuncias"("slug");
CREATE INDEX "denuncias_bairro_idx" ON "denuncias"("bairro");
CREATE INDEX "denuncias_status_idx" ON "denuncias"("status");
CREATE INDEX "denuncias_categoriaId_idx" ON "denuncias"("categoriaId");
CREATE INDEX "denuncias_createdAt_idx" ON "denuncias"("createdAt");
CREATE INDEX "denuncias_deletedAt_idx" ON "denuncias"("deletedAt");
CREATE INDEX "denuncias_slug_idx" ON "denuncias"("slug");
CREATE INDEX "denuncias_autorId_idx" ON "denuncias"("autorId");

CREATE INDEX "denuncia_status_historico_denunciaId_idx" ON "denuncia_status_historico"("denunciaId");
CREATE INDEX "denuncia_status_historico_createdAt_idx" ON "denuncia_status_historico"("createdAt");

CREATE INDEX "anexos_denunciaId_idx" ON "anexos"("denunciaId");
CREATE INDEX "anexos_deletedAt_idx" ON "anexos"("deletedAt");

CREATE INDEX "comentarios_denunciaId_idx" ON "comentarios"("denunciaId");
CREATE INDEX "comentarios_autorId_idx" ON "comentarios"("autorId");
CREATE INDEX "comentarios_deletedAt_idx" ON "comentarios"("deletedAt");

CREATE UNIQUE INDEX "apoios_denunciaId_usuarioId_key" ON "apoios"("denunciaId", "usuarioId");
CREATE INDEX "apoios_denunciaId_idx" ON "apoios"("denunciaId");
CREATE INDEX "apoios_usuarioId_idx" ON "apoios"("usuarioId");
CREATE INDEX "apoios_deletedAt_idx" ON "apoios"("deletedAt");

CREATE INDEX "notificacoes_usuarioId_idx" ON "notificacoes"("usuarioId");
CREATE INDEX "notificacoes_lida_idx" ON "notificacoes"("lida");
CREATE INDEX "notificacoes_deletedAt_idx" ON "notificacoes"("deletedAt");

CREATE INDEX "auditorias_acao_idx" ON "auditorias"("acao");
CREATE INDEX "auditorias_entidade_idx" ON "auditorias"("entidade");
CREATE INDEX "auditorias_createdAt_idx" ON "auditorias"("createdAt");
CREATE INDEX "auditorias_usuarioId_idx" ON "auditorias"("usuarioId");

-- AddForeignKey
ALTER TABLE "denuncias" ADD CONSTRAINT "denuncias_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "denuncias" ADD CONSTRAINT "denuncias_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "denuncia_status_historico" ADD CONSTRAINT "denuncia_status_historico_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "denuncias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "anexos" ADD CONSTRAINT "anexos_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "denuncias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "comentarios" ADD CONSTRAINT "comentarios_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "denuncias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "comentarios" ADD CONSTRAINT "comentarios_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "apoios" ADD CONSTRAINT "apoios_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "denuncias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "apoios" ADD CONSTRAINT "apoios_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_denunciaId_fkey" FOREIGN KEY ("denunciaId") REFERENCES "denuncias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "auditorias" ADD CONSTRAINT "auditorias_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
