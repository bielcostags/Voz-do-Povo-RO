import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuditAction,
  DenunciaStatus,
  NotificationType,
  Prisma,
} from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { generateSlug } from '../common/utils/slug.util';
import {
  CreateDenunciaDto,
  SearchDenunciaDto,
  UpdateDenunciaDto,
  UpdateStatusDto,
} from './dto/denuncia.dto';

const publicStatuses: DenunciaStatus[] = [
  DenunciaStatus.APROVADA,
  DenunciaStatus.RESOLVIDA,
  DenunciaStatus.EM_ANALISE,
];

@Injectable()
export class DenunciasService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
    private uploads: UploadsService,
  ) {}

  private denunciaInclude = {
    categoria: true,
    anexos: { where: { deletedAt: null }, orderBy: { ordem: 'asc' as const } },
    autor: { select: { id: true, name: true, avatarUrl: true } },
    _count: {
      select: {
        apoios: { where: { deletedAt: null } },
        comentarios: { where: { deletedAt: null } },
      },
    },
  };

  async create(userId: string, dto: CreateDenunciaDto) {
    if (!dto.anexos?.length) {
      throw new BadRequestException('Pelo menos uma imagem é obrigatória');
    }

    const slug = generateSlug(dto.bairro);
    const denuncia = await this.prisma.denuncia.create({
      data: {
        slug,
        descricao: dto.descricao,
        bairro: dto.bairro,
        endereco: dto.endereco,
        latitude: dto.latitude,
        longitude: dto.longitude,
        anonima: dto.anonima ?? false,
        categoriaId: dto.categoriaId,
        autorId: dto.anonima ? null : userId,
        status: DenunciaStatus.PENDENTE,
        historico: {
          create: {
            status: DenunciaStatus.PENDENTE,
            observacao: 'Denúncia registrada',
            alteradoPor: userId,
          },
        },
        anexos: {
          create: dto.anexos.map((a, i) => ({
            url: a.url,
            publicId: a.publicId,
            principal: a.principal ?? i === 0,
            ordem: a.ordem ?? i,
          })),
        },
      },
      include: this.denunciaInclude,
    });

    await this.checkDuplicates(denuncia.id, dto.bairro, dto.categoriaId);
    return denuncia;
  }

  async findPublic(query: SearchDenunciaDto) {
    const page = +(query.page || 1);
    const limit = +(query.limit || 10);
    const skip = (page - 1) * limit;

    const where: Prisma.DenunciaWhereInput = {
      deletedAt: null,
      status: query.status
        ? query.status
        : { in: publicStatuses },
    };

    if (query.bairro) where.bairro = { contains: query.bairro, mode: 'insensitive' };
    if (query.categoriaId) where.categoriaId = query.categoriaId;
    if (query.q) {
      where.OR = [
        { descricao: { contains: query.q, mode: 'insensitive' } },
        { bairro: { contains: query.q, mode: 'insensitive' } },
        { endereco: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    let orderBy: Prisma.DenunciaOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sort === 'supports') {
      orderBy = { apoios: { _count: 'desc' } };
    } else if (query.sort === 'comments') {
      orderBy = { comentarios: { _count: 'desc' } };
    }

    const [data, total] = await Promise.all([
      this.prisma.denuncia.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: this.denunciaInclude,
      }),
      this.prisma.denuncia.count({ where }),
    ]);

    return {
      data: data.map((d) => this.sanitizePublic(d)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + data.length < total,
    };
  }

  async findAdmin(query: SearchDenunciaDto) {
    const page = +(query.page || 1);
    const limit = +(query.limit || 20);
    const skip = (page - 1) * limit;

    const where: Prisma.DenunciaWhereInput = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.bairro) where.bairro = { contains: query.bairro, mode: 'insensitive' };
    if (query.categoriaId) where.categoriaId = query.categoriaId;
    if (query.q) {
      where.OR = [
        { descricao: { contains: query.q, mode: 'insensitive' } },
        { bairro: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.denuncia.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: this.denunciaInclude,
      }),
      this.prisma.denuncia.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findBySlug(slug: string, userId?: string) {
    const denuncia = await this.prisma.denuncia.findFirst({
      where: { slug, deletedAt: null },
      include: {
        ...this.denunciaInclude,
        historico: { orderBy: { createdAt: 'asc' } },
        comentarios: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          include: {
            autor: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        apoios: {
          where: { deletedAt: null },
          take: 10,
          include: { usuario: { select: { id: true, name: true } } },
        },
      },
    });

    if (!denuncia) throw new NotFoundException('Denúncia não encontrada');

    const isPublic = publicStatuses.includes(denuncia.status);
    if (!isPublic && denuncia.status !== DenunciaStatus.REJEITADA) {
      throw new NotFoundException('Denúncia não disponível');
    }
    if (denuncia.status === DenunciaStatus.REJEITADA) {
      throw new NotFoundException('Denúncia não disponível');
    }

    const userSupported = userId
      ? await this.prisma.apoio.findFirst({
          where: { denunciaId: denuncia.id, usuarioId: userId, deletedAt: null },
        })
      : null;

    const related = await this.findRelated(denuncia);
    return {
      ...this.sanitizePublic(denuncia),
      historico: denuncia.historico,
      comentarios: denuncia.comentarios,
      apoiosRecentes: denuncia.apoios,
      userSupported: !!userSupported,
      relacionadas: related,
    };
  }

  async updateStatus(
    id: string,
    adminId: string,
    dto: UpdateStatusDto,
    ip?: string,
  ) {
    const denuncia = await this.prisma.denuncia.findFirst({
      where: { id, deletedAt: null },
      include: { autor: true },
    });
    if (!denuncia) throw new NotFoundException();

    const updated = await this.prisma.denuncia.update({
      where: { id },
      data: {
        status: dto.status,
        historico: {
          create: {
            status: dto.status,
            observacao: dto.observacao,
            alteradoPor: adminId,
          },
        },
      },
      include: this.denunciaInclude,
    });

    const actionMap: Partial<Record<DenunciaStatus, AuditAction>> = {
      [DenunciaStatus.APROVADA]: AuditAction.APPROVAL,
      [DenunciaStatus.REJEITADA]: AuditAction.REJECTION,
      [DenunciaStatus.RESOLVIDA]: AuditAction.STATUS_CHANGE,
      [DenunciaStatus.EM_ANALISE]: AuditAction.STATUS_CHANGE,
    };

    await this.audit.log(
      actionMap[dto.status] || AuditAction.STATUS_CHANGE,
      'Denuncia',
      {
        usuarioId: adminId,
        entidadeId: id,
        detalhes: { status: dto.status, observacao: dto.observacao },
        ip,
      },
    );

    if (denuncia.autorId) {
      const notifMap: Partial<Record<DenunciaStatus, NotificationType>> = {
        [DenunciaStatus.APROVADA]: NotificationType.DENUNCIA_APROVADA,
        [DenunciaStatus.RESOLVIDA]: NotificationType.DENUNCIA_RESOLVIDA,
        [DenunciaStatus.EM_ANALISE]: NotificationType.RESPOSTA_ADMIN,
      };
      const tipo = notifMap[dto.status];
      if (tipo) {
        await this.notifications.create(
          denuncia.autorId,
          tipo,
          'Atualização na sua denúncia',
          dto.observacao || `Status alterado para ${dto.status}`,
          id,
        );
      }
    }

    return updated;
  }

  async update(id: string, dto: UpdateDenunciaDto, adminId: string) {
    const updated = await this.prisma.denuncia.update({
      where: { id },
      data: dto,
      include: this.denunciaInclude,
    });
    await this.audit.log(AuditAction.UPDATE, 'Denuncia', {
      usuarioId: adminId,
      entidadeId: id,
      detalhes: dto as unknown as Prisma.InputJsonValue,
    });
    return updated;
  }

  async softDelete(id: string, adminId: string, ip?: string) {
    const denuncia = await this.prisma.denuncia.findUnique({
      where: { id },
      include: { anexos: true },
    });
    if (!denuncia) throw new NotFoundException();

    for (const anexo of denuncia.anexos) {
      await this.uploads.deleteImage(anexo.publicId);
    }

    await this.prisma.denuncia.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.audit.log(AuditAction.DELETE, 'Denuncia', {
      usuarioId: adminId,
      entidadeId: id,
      ip,
    });

    return { message: 'Denúncia excluída' };
  }

  async findNearby(lat: number, lng: number, radiusKm = 2) {
    const denuncias = await this.prisma.denuncia.findMany({
      where: {
        deletedAt: null,
        status: { in: publicStatuses },
        latitude: { not: null },
        longitude: { not: null },
      },
      include: this.denunciaInclude,
    });

    return denuncias
      .filter((d) => {
        if (d.latitude == null || d.longitude == null) return false;
        const dist = this.haversine(lat, lng, d.latitude, d.longitude);
        return dist <= radiusKm;
      })
      .slice(0, 10);
  }

  private sanitizePublic(denuncia: {
    anonima: boolean;
    autor: { id: string; name: string; avatarUrl: string | null } | null;
    anexos: { url: string; principal: boolean }[];
    [key: string]: unknown;
  }) {
    return {
      ...denuncia,
      autor: denuncia.anonima ? null : denuncia.autor,
      imagemPrincipal:
        denuncia.anexos.find((a) => a.principal)?.url || denuncia.anexos[0]?.url,
    };
  }

  private async findRelated(denuncia: {
    id: string;
    bairro: string;
    categoriaId: string;
  }) {
    return this.prisma.denuncia.findMany({
      where: {
        id: { not: denuncia.id },
        deletedAt: null,
        status: { in: publicStatuses },
        OR: [
          { bairro: denuncia.bairro },
          { categoriaId: denuncia.categoriaId },
        ],
      },
      take: 5,
      include: this.denunciaInclude,
    });
  }

  private async checkDuplicates(
    denunciaId: string,
    bairro: string,
    categoriaId: string,
  ) {
    const similar = await this.prisma.denuncia.findFirst({
      where: {
        id: { not: denunciaId },
        bairro,
        categoriaId,
        deletedAt: null,
        status: { in: publicStatuses },
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    });
    if (similar) {
      await this.prisma.denuncia.update({
        where: { id: denunciaId },
        data: { duplicateOf: similar.id },
      });
    }
  }

  private haversine(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}
