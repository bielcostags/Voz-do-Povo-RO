export type UserRole = "USER" | "ADMIN";

export type DenunciaStatus =
  | "PENDENTE"
  | "EM_ANALISE"
  | "APROVADA"
  | "REJEITADA"
  | "RESOLVIDA";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
}

export interface Categoria {
  id: string;
  nome: string;
  slug: string;
  icone?: string | null;
}

export interface Anexo {
  id?: string;
  url: string;
  publicId: string;
  principal: boolean;
}

export interface Denuncia {
  id: string;
  slug: string;
  descricao: string;
  bairro: string;
  endereco?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  anonima: boolean;
  status: DenunciaStatus;
  createdAt: string;
  categoria: Categoria;
  anexos: Anexo[];
  imagemPrincipal?: string;
  autor?: { id: string; name: string; avatarUrl?: string | null } | null;
  _count?: { apoios: number; comentarios: number };
  userSupported?: boolean;
}

export interface Comentario {
  id: string;
  conteudo: string;
  createdAt: string;
  autor: { id: string; name: string; avatarUrl?: string | null };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}
