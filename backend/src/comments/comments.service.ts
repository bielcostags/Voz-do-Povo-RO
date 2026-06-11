import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import sanitizeHtml from 'sanitize-html';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async create(denunciaId: string, userId: string, dto: CreateCommentDto) {
    const conteudo = sanitizeHtml(dto.conteudo.trim(), {
      allowedTags: [],
      allowedAttributes: {},
    });
    if (!conteudo) throw new Error('Comentário vazio');

    const denuncia = await this.prisma.denuncia.findFirst({
      where: { id: denunciaId, deletedAt: null },
    });
    if (!denuncia) throw new NotFoundException('Denúncia não encontrada');

    const comment = await this.prisma.comentario.create({
      data: { denunciaId, autorId: userId, conteudo },
      include: {
        autor: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    if (denuncia.autorId && denuncia.autorId !== userId) {
      await this.notifications.create(
        denuncia.autorId,
        NotificationType.COMENTARIO_RECEBIDO,
        'Novo comentário',
        'Alguém comentou na sua denúncia',
        denunciaId,
      );
    }

    return comment;
  }

  findByDenuncia(denunciaId: string) {
    return this.prisma.comentario.findMany({
      where: { denunciaId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        autor: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
  }

  softDelete(id: string) {
    return this.prisma.comentario.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
