import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUrl, Min } from 'class-validator';
import { AdType } from '@prisma/client';

export class CreateAdDto {
  @IsString()
  business_id: string;

  @IsString()
  title: string;

  @IsUrl()
  media_url: string;

  @IsEnum(AdType)
  type: AdType;

  @IsInt()
  @Min(1)
  duration_seconds: number;

  @IsBoolean()
  @IsOptional()
  skip_allowed?: boolean;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
