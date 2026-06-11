"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";

export default function TransparenciaPage() {
  const [data, setData] = useState<{
    totals: Record<string, number>;
    porBairro: { bairro: string; total: number }[];
    porCategoria: { categoria: string; total: number }[];
  } | null>(null);

  useEffect(() => {
    api.get("/dashboard/public").then((r) => setData(r.data));
  }, []);

  if (!data) return <div className="p-8"><Skeleton className="h-96" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">Painel de Transparência</h1>
      <p className="mb-8 text-muted-foreground">
        Dados públicos sobre denúncias registradas na plataforma Voz do POVO - RO.
      </p>

      <div className="mb-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {Object.entries(data.totals).map(([key, value]) => (
          <Card key={key}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-600">{value}</p>
              <p className="text-xs capitalize text-muted-foreground">{key}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Denúncias por bairro</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.porBairro}>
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
          <CardHeader><CardTitle>Denúncias por categoria</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.porCategoria} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="categoria" type="category" width={120} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="total" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
