import { Controller, Get, Query } from '@nestjs/common';
import { RankingService } from './ranking.service';

@Controller('ranking')
export class RankingController {
  constructor(private rankingService: RankingService) {}

  @Get('bairros')
  getBairros(@Query('limit') limit = '10') {
    return this.rankingService.getBairrosRanking(+limit);
  }
}
