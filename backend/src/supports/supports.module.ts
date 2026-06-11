import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { SupportsController } from './supports.controller';
import { SupportsService } from './supports.service';

@Module({
  imports: [NotificationsModule],
  controllers: [SupportsController],
  providers: [SupportsService],
})
export class SupportsModule {}
