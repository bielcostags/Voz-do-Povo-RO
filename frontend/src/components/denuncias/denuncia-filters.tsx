"use client";

import { Input } from "@/components/ui/input";
import type { Categoria } from "@/types";

interface FiltersProps {
  bairro: string;
  categoriaId: string;
  status: string;
  q: string;
  sort: string;
  categorias: Categoria[];
  onChange: (key: string, value: string) => void;
}

export function DenunciaFilters({
  bairro,
  categoriaId,
  status,
  q,
  sort,
  categorias,
  onChange,
}: FiltersProps) {
  return (
    <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
      <Input
        placeholder="Buscar palavra-chave..."
        value={q}
        onChange={(e) => onChange("q", e.target.value)}
      />
      <Input
        placeholder="Bairro..."
        value={bairro}
        onChange={(e) => onChange("bairro", e.target.value)}
      />
      <select
        className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
        value={categoriaId}
        onChange={(e) => onChange("categoriaId", e.target.value)}
      >
        <option value="">Todas categorias</option>
        {categorias.map((c) => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
      </select>
      <select
        className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
        value={status}
        onChange={(e) => onChange("status", e.target.value)}
      >
        <option value="">Todos status</option>
        <option value="APROVADA">Aprovada</option>
        <option value="EM_ANALISE">Em análise</option>
        <option value="RESOLVIDA">Resolvida</option>
      </select>
      <select
        className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
        value={sort}
        onChange={(e) => onChange("sort", e.target.value)}
      >
        <option value="recent">Mais recentes</option>
        <option value="supports">Mais apoiadas</option>
        <option value="comments">Mais comentadas</option>
      </select>
    </div>
  );
}
