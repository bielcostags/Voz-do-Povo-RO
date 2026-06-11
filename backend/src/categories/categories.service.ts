import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.categoria.findMany({
      where: { deletedAt: null },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: string) {
    const cat = await this.prisma.categoria.findFirst({
      where: { id, deletedAt: null },
    });
    if (!cat) throw new NotFoundException('Categoria não encontrada');
    return cat;
  }

  create(dto: CreateCategoryDto) {
    const slug = dto.nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return this.prisma.categoria.create({
      data: { ...dto, slug },
    });
  }

  update(id: string, dto: UpdateCategoryDto) {
    return this.prisma.categoria.update({ where: { id }, data: dto });
  }

  softDelete(id: string) {
    return this.prisma.categoria.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
