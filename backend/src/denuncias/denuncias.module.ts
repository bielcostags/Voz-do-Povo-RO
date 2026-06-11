import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UploadsModule } from '../uploads/uploads.module';
import { DenunciasController } from './denuncias.controller';
import { DenunciasService } from './denuncias.service';

@Module({
  imports: [AuditModule, NotificationsModule, UploadsModule],
  controllers: [DenunciasController],
  providers: [DenunciasService],
  exports: [DenunciasService],
})
export class DenunciasModule {}
