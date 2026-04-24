import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const FALLBACK_AD = {
  id: null,
  title: 'Welcome',
  media_url: null,
  duration_seconds: 10,
};

@Injectable()
export class CaptiveService {
  constructor(private readonly prisma: PrismaService) {}

  async getAd(location_id: string) {
    const location = await this.prisma.location.findUnique({
      where: { id: location_id },
    });
    if (!location) throw new NotFoundException(`Location ${location_id} not found`);

    const ad = await this.prisma.ad.findFirst({
      where: { business_id: location.business_id, is_active: true },
      orderBy: { created_at: 'desc' },
    });

    if (!ad) return FALLBACK_AD;

    return {
      id: ad.id,
      title: ad.title,
      media_url: ad.media_url,
      duration_seconds: ad.duration_seconds,
    };
  }
}
