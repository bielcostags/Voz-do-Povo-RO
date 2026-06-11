import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import {
  CreateDenunciaDto,
  SearchDenunciaDto,
  UpdateDenunciaDto,
  UpdateStatusDto,
} from './dto/denuncia.dto';
import { DenunciasService } from './denuncias.service';

@Controller('denuncias')
export class DenunciasController {
  constructor(private denunciasService: DenunciasService) {}

  @Get()
  findPublic(@Query() query: SearchDenunciaDto) {
    return this.denunciasService.findPublic(query);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAdmin(@Query() query: SearchDenunciaDto) {
    return this.denunciasService.findAdmin(query);
  }

  @Get('nearby')
  findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius = '2',
  ) {
    return this.denunciasService.findNearby(+lat, +lng, +radius);
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  findOne(
    @Param('slug') slug: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.denunciasService.findBySlug(slug, userId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDenunciaDto,
  ) {
    return this.denunciasService.create(userId, dto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body() dto: UpdateStatusDto,
    @Req() req: Request,
  ) {
    return this.denunciasService.updateStatus(id, adminId, dto, req.ip);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body() dto: UpdateDenunciaDto,
  ) {
    return this.denunciasService.update(id, dto, adminId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Req() req: Request,
  ) {
    return this.denunciasService.softDelete(id, adminId, req.ip);
  }
}
