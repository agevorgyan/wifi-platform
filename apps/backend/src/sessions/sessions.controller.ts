import { Controller, Post, Body } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { StartSessionDto } from './dto/start-session.dto';
import { CompleteSessionDto } from './dto/complete-session.dto';

@Controller('session')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('start')
  start(@Body() dto: StartSessionDto) {
    return this.sessionsService.start(dto);
  }

  @Post('complete')
  complete(@Body() dto: CompleteSessionDto) {
    return this.sessionsService.complete(dto);
  }
}
