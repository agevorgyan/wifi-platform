import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MikrotikService } from '../mikrotik/mikrotik.service';
import { StartSessionDto } from './dto/start-session.dto';
import { CompleteSessionDto } from './dto/complete-session.dto';

@Injectable()
export class SessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mikrotik: MikrotikService,
  ) {}

  async start(dto: StartSessionDto) {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.location_id },
    });
    if (!location) throw new NotFoundException(`Location ${dto.location_id} not found`);

    if (dto.ad_id) {
      const ad = await this.prisma.ad.findUnique({ where: { id: dto.ad_id } });
      if (!ad) throw new NotFoundException(`Ad ${dto.ad_id} not found`);
    }

    return this.prisma.session.create({
      data: {
        location_id: dto.location_id,
        device_mac: dto.device_mac,
        ip_address: dto.ip_address,
        ad_id: dto.ad_id ?? null,
        started_at: new Date(),
      },
      include: { location: true, ad: true },
    });
  }

  async complete(dto: CompleteSessionDto) {
    const session = await this.prisma.session.findUnique({
      where: { id: dto.session_id },
      include: { location: true },
    });

    if (!session) throw new NotFoundException(`Session ${dto.session_id} not found`);
    if (session.ended_at) throw new ConflictException('Session already completed');

    await this.prisma.session.update({
      where: { id: dto.session_id },
      data: { ended_at: new Date() },
    });

    await this.mikrotik.allowInternetAccess(
      {
        router_ip: session.location.router_ip,
        router_username: session.location.router_username,
        router_password: session.location.router_password,
      },
      session.device_mac,
      session.ip_address,
    );

    return { success: true, session_id: dto.session_id };
  }
}
