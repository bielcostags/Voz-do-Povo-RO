import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupportsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async support(denunciaId: string, userId: string) {
    const denuncia = await this.prisma.denuncia.findFirst({
      where: { id: denunciaId, deletedAt: null },
    });
    if (!denuncia) throw new NotFoundException('Denúncia não encontrada');

    const existing = await this.prisma.apoio.findUnique({
      where: { denunciaId_usuarioId: { denunciaId, usuarioId: userId } },
    });

    if (existing && !existing.deletedAt) {
      throw new BadRequestException('Você já apoiou esta denúncia');
    }

    let apoio;
    if (existing) {
      apoio = await this.prisma.apoio.update({
        where: { id: existing.id },
        data: { deletedAt: null },
      });
    } else {
      apoio = await this.prisma.apoio.create({
        data: { denunciaId, usuarioId: userId },
      });
    }

    if (denuncia.autorId && denuncia.autorId !== userId) {
      await this.notifications.create(
        denuncia.autorId,
        NotificationType.APOIO_RECEBIDO,
        'Novo apoio',
        'Alguém apoiou sua denúncia',
        denunciaId,
      );
    }

    const total = await this.prisma.apoio.count({
      where: { denunciaId, deletedAt: null },
    });

    return { apoio, total };
  }

  async unsupport(denunciaId: string, userId: string) {
    const apoio = await this.prisma.apoio.findUnique({
      where: { denunciaId_usuarioId: { denunciaId, usuarioId: userId } },
    });
    if (!apoio || apoio.deletedAt) {
      throw new BadRequestException('Apoio não encontrado');
    }

    await this.prisma.apoio.update({
      where: { id: apoio.id },
      data: { deletedAt: new Date() },
    });

    const total = await this.prisma.apoio.count({
      where: { denunciaId, deletedAt: null },
    });

    return { total };
  }

  async getTotal(denunciaId: string) {
    const total = await this.prisma.apoio.count({
      where: { denunciaId, deletedAt: null },
    });
    return { total };
  }
}
