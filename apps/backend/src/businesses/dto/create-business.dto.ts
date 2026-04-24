import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Plan } from '@prisma/client';

export class CreateBusinessDto {
  @IsString()
  name: string;

  @IsEnum(Plan)
  @IsOptional()
  plan?: Plan;
}
