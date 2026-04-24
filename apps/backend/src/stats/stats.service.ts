import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [totalSessions, totalAds, perLocation] = await Promise.all([
      this.prisma.session.count(),
      this.prisma.ad.count({ where: { is_active: true } }),
      this.prisma.session.groupBy({
        by: ['location_id'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    const locationIds = perLocation.map((p) => p.location_id);
    const locations = await this.prisma.location.findMany({
      where: { id: { in: locationIds } },
      select: { id: true, name: true },
    });

    return {
      total_sessions: totalSessions,
      active_ads: totalAds,
      per_location: perLocation.map((p) => ({
        location_id: p.location_id,
        location_name: locations.find((l) => l.id === p.location_id)?.name ?? 'Unknown',
        sessions: p._count.id,
      })),
    };
  }
}
