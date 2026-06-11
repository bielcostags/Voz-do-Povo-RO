"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";

interface RankingItem {
  posicao: number;
  bairro: string;
  total: number;
  percentual: number;
}

export default function RankingPage() {
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [totalGeral, setTotalGeral] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ ranking: RankingItem[]; totalGeral: number }>("/ranking/bairros?limit=10")
      .then((r) => {
        setRanking(r.data.ranking);
        setTotalGeral(r.data.totalGeral);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8 text-center">
        <Trophy className="mx-auto mb-2 h-10 w-10 text-amber-500" />
        <h1 className="text-2xl font-bold">Ranking de Bairros</h1>
        <p className="text-muted-foreground">Top 10 bairros com mais denúncias em Porto Velho</p>
        <p className="mt-2 text-sm">Total geral: <strong>{totalGeral}</strong> denúncias</p>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : (
        <div className="space-y-3">
          {ranking.map((item, i) => (
            <motion.div
              key={item.bairro}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${
                    item.posicao <= 3 ? "bg-amber-500 text-white" : "bg-muted"
                  }`}>
                    {item.posicao}
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold">{item.bairro}</p>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${item.percentual}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{item.total}</p>
                    <p className="text-xs text-muted-foreground">{item.percentual}%</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
