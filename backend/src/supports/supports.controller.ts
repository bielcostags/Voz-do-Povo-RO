import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { SupportsService } from './supports.service';

@Controller('supports')
export class SupportsController {
  constructor(private supportsService: SupportsService) {}

  @Get(':denunciaId/count')
  getTotal(@Param('denunciaId') denunciaId: string) {
    return this.supportsService.getTotal(denunciaId);
  }

  @Post(':denunciaId')
  @UseGuards(JwtAuthGuard)
  support(
    @Param('denunciaId') denunciaId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.supportsService.support(denunciaId, userId);
  }

  @Delete(':denunciaId')
  @UseGuards(JwtAuthGuard)
  unsupport(
    @Param('denunciaId') denunciaId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.supportsService.unsupport(denunciaId, userId);
  }
}
