import { Injectable } from '@nestjs/common';
import { DenunciaStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getMetrics() {
    const [
      total,
      pendentes,
      emAnalise,
      aprovadas,
      rejeitadas,
      resolvidas,
      porBairro,
      porCategoria,
      mensal,
    ] = await Promise.all([
      this.prisma.denuncia.count({ where: { deletedAt: null } }),
      this.prisma.denuncia.count({
        where: { deletedAt: null, status: DenunciaStatus.PENDENTE },
      }),
      this.prisma.denuncia.count({
        where: { deletedAt: null, status: DenunciaStatus.EM_ANALISE },
      }),
      this.prisma.denuncia.count({
        where: { deletedAt: null, status: DenunciaStatus.APROVADA },
      }),
      this.prisma.denuncia.count({
        where: { deletedAt: null, status: DenunciaStatus.REJEITADA },
      }),
      this.prisma.denuncia.count({
        where: { deletedAt: null, status: DenunciaStatus.RESOLVIDA },
      }),
      this.prisma.denuncia.groupBy({
        by: ['bairro'],
        where: { deletedAt: null },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.denuncia.groupBy({
        by: ['categoriaId'],
        where: { deletedAt: null },
        _count: { id: true },
      }),
      this.getMonthlyStats(),
    ]);

    const categorias = await this.prisma.categoria.findMany();
    const categoriaMap = Object.fromEntries(categorias.map((c) => [c.id, c.nome]));

    return {
      totals: {
        total,
        pendentes,
        emAnalise,
        aprovadas,
        rejeitadas,
        resolvidas,
      },
      porBairro: porBairro.map((b) => ({
        bairro: b.bairro,
        total: b._count.id,
      })),
      porCategoria: porCategoria.map((c) => ({
        categoria: categoriaMap[c.categoriaId] || 'Desconhecida',
        total: c._count.id,
      })),
      mensal,
      updatedAt: new Date().toISOString(),
    };
  }

  private async getMonthlyStats() {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const denuncias = await this.prisma.denuncia.findMany({
      where: { deletedAt: null, createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });

    const months: Record<string, number> = {};
    for (const d of denuncias) {
      const key = `${d.createdAt.getFullYear()}-${String(d.createdAt.getMonth() + 1).padStart(2, '0')}`;
      months[key] = (months[key] || 0) + 1;
    }

    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, total]) => ({ mes, total }));
  }
}
