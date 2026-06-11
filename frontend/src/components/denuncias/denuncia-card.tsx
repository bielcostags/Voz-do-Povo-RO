"use client";

import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";
import { MessageCircle, ThumbsUp, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Denuncia, DenunciaStatus } from "@/types";
import { toast } from "sonner";

const statusMap: Record<DenunciaStatus, { label: string; variant: "default" | "warning" | "success" | "danger" | "secondary" }> = {
  PENDENTE: { label: "Pendente", variant: "warning" },
  EM_ANALISE: { label: "Em análise", variant: "secondary" },
  APROVADA: { label: "Aprovada", variant: "default" },
  REJEITADA: { label: "Rejeitada", variant: "danger" },
  RESOLVIDA: { label: "Resolvida", variant: "success" },
};

interface DenunciaCardProps {
  denuncia: Denuncia;
  index?: number;
}

export function DenunciaCard({ denuncia, index = 0 }: DenunciaCardProps) {
  const status = statusMap[denuncia.status];
  const img = denuncia.imagemPrincipal || denuncia.anexos?.[0]?.url;

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `${window.location.origin}/denuncia/${denuncia.slug}`;
    if (navigator.share) {
      await navigator.share({ title: denuncia.categoria.nome, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado!");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link href={`/denuncia/${denuncia.slug}`}>
        <Card className="overflow-hidden transition-all hover:border-emerald-500/50">
          {img && (
            <div className="relative aspect-video w-full bg-muted">
              <Image src={img} alt={denuncia.categoria.nome} fill className="object-cover" />
            </div>
          )}
          <CardContent className="p-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant={status.variant}>{status.label}</Badge>
              <Badge variant="outline">{denuncia.categoria.nome}</Badge>
              <span className="text-xs text-muted-foreground">{denuncia.bairro}</span>
            </div>
            <p className="line-clamp-2 text-sm text-foreground">{denuncia.descricao}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4" />
                  {denuncia._count?.apoios ?? 0}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-4 w-4" />
                  {denuncia._count?.comentarios ?? 0}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(denuncia.createdAt), { addSuffix: true, locale: ptBR })}
                </span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
