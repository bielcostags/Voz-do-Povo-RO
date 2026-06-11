import { Injectable } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async create(
    usuarioId: string,
    tipo: NotificationType,
    titulo: string,
    mensagem: string,
    denunciaId?: string,
  ) {
    return this.prisma.notificacao.create({
      data: { usuarioId, tipo, titulo, mensagem, denunciaId },
    });
  }

  findByUser(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    return this.prisma.notificacao.findMany({
      where: { usuarioId: userId, deletedAt: null },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { denuncia: { select: { id: true, slug: true } } },
    });
  }

  markAsRead(id: string, userId: string) {
    return this.prisma.notificacao.updateMany({
      where: { id, usuarioId: userId },
      data: { lida: true },
    });
  }

  markAllAsRead(userId: string) {
    return this.prisma.notificacao.updateMany({
      where: { usuarioId: userId, lida: false },
      data: { lida: true },
    });
  }

  softDelete(id: string, userId: string) {
    return this.prisma.notificacao.updateMany({
      where: { id, usuarioId: userId },
      data: { deletedAt: new Date() },
    });
  }
}
