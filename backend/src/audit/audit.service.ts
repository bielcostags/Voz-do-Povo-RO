import { Injectable } from '@nestjs/common';
import { AuditAction, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(
    acao: AuditAction,
    entidade: string,
    options?: {
      usuarioId?: string;
      entidadeId?: string;
      detalhes?: Prisma.InputJsonValue;
      ip?: string;
    },
  ) {
    return this.prisma.auditoria.create({
      data: {
        acao,
        entidade,
        usuarioId: options?.usuarioId,
        entidadeId: options?.entidadeId,
        detalhes: options?.detalhes,
        ip: options?.ip,
      },
    });
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.auditoria.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          usuario: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.auditoria.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
