import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RankingService {
  constructor(private prisma: PrismaService) {}

  async getBairrosRanking(limit = 10) {
    const grouped = await this.prisma.denuncia.groupBy({
      by: ['bairro'],
      where: { deletedAt: null },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    const total = grouped.reduce((sum, g) => sum + g._count.id, 0);
    const grandTotal = await this.prisma.denuncia.count({
      where: { deletedAt: null },
    });

    return {
      ranking: grouped.map((g, i) => ({
        posicao: i + 1,
        bairro: g.bairro,
        total: g._count.id,
        percentual: grandTotal
          ? Math.round((g._count.id / grandTotal) * 1000) / 10
          : 0,
      })),
      totalGeral: grandTotal,
      topTotal: total,
    };
  }
}
