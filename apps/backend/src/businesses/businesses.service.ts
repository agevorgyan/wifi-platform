import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { CreateBusinessUserDto } from './dto/create-business-user.dto';

@Injectable()
export class BusinessesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.business.findMany({
      orderBy: { created_at: 'desc' },
      include: {
        _count: { select: { users: true, locations: true, ads: true } },
      },
    });
  }

  create(dto: CreateBusinessDto) {
    return this.prisma.business.create({
      data: { name: dto.name, plan: dto.plan ?? 'starter' },
    });
  }

  async createUser(businessId: string, dto: CreateBusinessUserDto) {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException(`Business ${businessId} not found`);

    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 10);
    return this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        role: dto.role ?? 'admin',
        business_id: businessId,
      },
      select: { id: true, email: true, role: true, business_id: true },
    });
  }
}
