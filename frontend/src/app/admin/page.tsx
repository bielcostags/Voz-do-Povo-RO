"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { Denuncia } from "@/types";

const COLORS = ["#059669", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface Metrics {
  totals: {
    total: number;
    pendentes: number;
    emAnalise: number;
    aprovadas: number;
    rejeitadas: number;
    resolvidas: number;
  };
  porBairro: { bairro: string; total: number }[];
  porCategoria: { categoria: string; total: number }[];
  mensal: { mes: string; total: number }[];
}

export default function AdminPage() {
  const router = useRouter();
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin()) {
      router.push("/login");
      return;
    }
    Promise.all([
      api.get<Metrics>("/dashboard"),
      api.get<{ data: Denuncia[] }>("/denuncias/admin?status=PENDENTE"),
    ]).then(([m, d]) => {
      setMetrics(m.data);
      setDenuncias(d.data.data);
    }).finally(() => setLoading(false));
  }, [isAdmin, router]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/denuncias/${id}/status`, { status });
      toast.success(`Status alterado para ${status}`);
      setDenuncias((prev) => prev.filter((d) => d.id !== id));
      if (metrics) {
        setMetrics({
          ...metrics,
          totals: {
            ...metrics.totals,
            pendentes: metrics.totals.pendentes - 1,
            [status === "APROVADA" ? "aprovadas" : status === "REJEITADA" ? "rejeitadas" : "emAnalise"]:
              (metrics.totals as Record<string, number>)[
                status === "APROVADA" ? "aprovadas" : status === "REJEITADA" ? "rejeitadas" : "emAnalise"
              ] + 1,
          },
        });
      }
    } catch {
      toast.error("Erro ao atualizar status");
    }
  };

  if (loading) return <div className="p-8"><Skeleton className="h-96" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">Painel Administrativo</h1>

      {metrics && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {[
            { label: "Total", value: metrics.totals.total },
            { label: "Pendentes", value: metrics.totals.pendentes },
            { label: "Em análise", value: metrics.totals.emAnalise },
            { label: "Aprovadas", value: metrics.totals.aprovadas },
            { label: "Rejeitadas", value: metrics.totals.rejeitadas },
            { label: "Resolvidas", value: metrics.totals.resolvidas },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-emerald-600">{item.value}</p>
                <p className="text-sm text-muted-foreground">{item.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Por bairro</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={metrics?.porBairro.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bairro" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#059669" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Por categoria</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={metrics?.porCategoria} dataKey="total" nameKey="categoria" cx="50%" cy="50%" outerRadius={80} label>
                  {metrics?.porCategoria.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Denúncias mensais</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metrics?.mensal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Denúncias pendentes</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {denuncias.map((d) => (
              <div key={d.id} className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="mb-1 flex gap-2">
                    <Badge>{d.categoria.nome}</Badge>
                    <Badge variant="outline">{d.bairro}</Badge>
                  </div>
                  <p className="line-clamp-2 text-sm">{d.descricao}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => updateStatus(d.id, "APROVADA")}>Aprovar</Button>
                  <Button size="sm" variant="outline" onClick={() => updateStatus(d.id, "EM_ANALISE")}>Análise</Button>
                  <Button size="sm" variant="destructive" onClick={() => updateStatus(d.id, "REJEITADA")}>Rejeitar</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(d.id, "RESOLVIDA")}>Resolver</Button>
                </div>
              </div>
            ))}
            {denuncias.length === 0 && (
              <p className="text-center text-muted-foreground">Nenhuma denúncia pendente</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
