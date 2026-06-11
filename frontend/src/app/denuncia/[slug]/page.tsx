"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { formatDistanceToNow, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ThumbsUp, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DenunciaCard } from "@/components/denuncias/denuncia-card";
import { MapView } from "@/components/maps/map-view";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { Comentario, Denuncia } from "@/types";

export default function DenunciaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [denuncia, setDenuncia] = useState<Denuncia & {
    historico?: { status: string; observacao?: string; createdAt: string }[];
    comentarios?: Comentario[];
    relacionadas?: Denuncia[];
    userSupported?: boolean;
  } | null>(null);
  const [supports, setSupports] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get(`/denuncias/${slug}`);
      setDenuncia(data);
      setSupports(data._count?.apoios ?? 0);
    } catch {
      toast.error("Denúncia não encontrada");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [slug]);

  const toggleSupport = async () => {
    if (!isAuthenticated()) {
      toast.error("Faça login para apoiar");
      return;
    }
    try {
      if (denuncia?.userSupported) {
        const { data } = await api.delete(`/supports/${denuncia.id}`);
        setSupports(data.total);
        setDenuncia((d) => d ? { ...d, userSupported: false } : d);
      } else {
        const { data } = await api.post(`/supports/${denuncia!.id}`);
        setSupports(data.total);
        setDenuncia((d) => d ? { ...d, userSupported: true } : d);
      }
    } catch {
      toast.error("Erro ao processar apoio");
    }
  };

  const submitComment = async () => {
    if (!comment.trim()) return;
    if (!isAuthenticated()) {
      toast.error("Faça login para comentar");
      return;
    }
    try {
      await api.post(`/comments/denuncia/${denuncia!.id}`, { conteudo: comment });
      setComment("");
      load();
      toast.success("Comentário publicado");
    } catch {
      toast.error("Erro ao comentar");
    }
  };

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-8"><Skeleton className="h-96" /></div>;
  if (!denuncia) return <p className="py-12 text-center">Denúncia não encontrada</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge>{denuncia.categoria.nome}</Badge>
        <Badge variant="outline">{denuncia.bairro}</Badge>
        <Badge variant="secondary">{denuncia.status}</Badge>
      </div>

      <div className="mb-6 grid gap-2 sm:grid-cols-2">
        {denuncia.anexos.map((a, i) => (
          <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted">
            <Image src={a.url} alt="" fill className="object-cover" />
          </div>
        ))}
      </div>

      <p className="mb-6 text-lg">{denuncia.descricao}</p>

      {denuncia.endereco && <p className="mb-4 text-sm text-muted-foreground">📍 {denuncia.endereco}</p>}

      {denuncia.latitude && denuncia.longitude && (
        <div className="mb-6">
          <h3 className="mb-2 font-semibold">Localização</h3>
          <MapView latitude={denuncia.latitude} longitude={denuncia.longitude} height="350px" />
        </div>
      )}

      <div className="mb-8 flex items-center gap-4">
        <Button variant={denuncia.userSupported ? "default" : "outline"} onClick={toggleSupport}>
          <ThumbsUp className="mr-2 h-4 w-4" />
          {supports} apoios
        </Button>
        <span className="flex items-center gap-1 text-muted-foreground">
          <MessageCircle className="h-4 w-4" />
          {denuncia._count?.comentarios ?? 0} comentários
        </span>
        <span className="text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(denuncia.createdAt), { addSuffix: true, locale: ptBR })}
        </span>
      </div>

      {denuncia.historico && denuncia.historico.length > 0 && (
        <Card className="mb-8">
          <CardContent className="p-4">
            <h3 className="mb-3 font-semibold">Histórico de status</h3>
            <div className="space-y-2">
              {denuncia.historico.map((h, i) => (
                <div key={i} className="flex justify-between border-b border-border py-2 text-sm last:border-0">
                  <span>{h.status} {h.observacao && `- ${h.observacao}`}</span>
                  <span className="text-muted-foreground">{format(new Date(h.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-8">
        <CardContent className="p-4">
          <h3 className="mb-3 font-semibold">Comentários</h3>
          <div className="mb-4 flex gap-2">
            <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Escreva um comentário..." />
            <Button onClick={submitComment}>Enviar</Button>
          </div>
          <div className="space-y-3">
            {denuncia.comentarios?.map((c) => (
              <div key={c.id} className="rounded-lg bg-muted p-3">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{c.autor.name}</span>
                  <span className="text-muted-foreground">
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true, locale: ptBR })}
                  </span>
                </div>
                <p className="mt-1">{c.conteudo}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {denuncia.relacionadas && denuncia.relacionadas.length > 0 && (
        <section>
          <h3 className="mb-4 text-lg font-semibold">Denúncias relacionadas</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {denuncia.relacionadas.map((d, i) => (
              <DenunciaCard key={d.id} denuncia={d} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
