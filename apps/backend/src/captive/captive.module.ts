import { Module } from '@nestjs/common';
import { CaptiveService } from './captive.service';
import { CaptiveController } from './captive.controller';

@Module({
  providers: [CaptiveService],
  controllers: [CaptiveController],
})
export class CaptiveModule {}
