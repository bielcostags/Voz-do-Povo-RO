"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DenunciaCard } from "@/components/denuncias/denuncia-card";
import { DenunciaFilters } from "@/components/denuncias/denuncia-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import type { Categoria, Denuncia, PaginatedResponse } from "@/types";

export default function HomePage() {
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    bairro: "",
    categoriaId: "",
    status: "",
    q: "",
    sort: "recent",
  });
  const observerRef = useRef<HTMLDivElement>(null);

  const fetchDenuncias = useCallback(
    async (pageNum: number, reset = false) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "10",
          sort: filters.sort,
          ...(filters.bairro && { bairro: filters.bairro }),
          ...(filters.categoriaId && { categoriaId: filters.categoriaId }),
          ...(filters.status && { status: filters.status }),
          ...(filters.q && { q: filters.q }),
        });
        const { data } = await api.get<PaginatedResponse<Denuncia>>(
          `/denuncias?${params}`,
        );
        setDenuncias((prev) => (reset ? data.data : [...prev, ...data.data]));
        setHasMore(data.hasMore ?? false);
      } catch {
        setDenuncias([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    api.get<Categoria[]>("/categories").then((r) => setCategorias(r.data));
  }, []);

  useEffect(() => {
    setPage (1);
    fetchDenuncias(1, true);
  }, [fetchDenuncias]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          const next = page + 1;
          setPage(next);
          fetchDenuncias(next);
        }
      },
      { threshold: 0.1 },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, page, fetchDenuncias]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <section className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Voz do <span className="text-emerald-600">POVO</span> - RO
        </h1>
        <p className="mt-2 text-muted-foreground">
          Acompanhe denúncias aprovadas em Porto Velho e participe da transformação da cidade.
        </p>
      </section>

      <DenunciaFilters
        {...filters}
        categorias={categorias}
        onChange={handleFilterChange}
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {denuncias.map((d, i) => (
          <DenunciaCard key={d.id} denuncia={d} index={i} />
        ))}
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
      </div>

      {!loading && denuncias.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          Nenhuma denúncia encontrada com os filtros selecionados.
        </p>
      )}

      <div ref={observerRef} className="py-8 text-center">
        {hasMore && !loading && (
          <Button variant="outline" onClick={() => { setPage((p) => p + 1); fetchDenuncias(page + 1); }}>
            Carregar mais
          </Button>
        )}
      </div>
    </div>
  );
}
