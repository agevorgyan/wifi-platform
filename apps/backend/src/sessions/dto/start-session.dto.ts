import { IsIP, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class StartSessionDto {
  @IsUUID()
  location_id: string;

  @IsString()
  @Matches(/^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/, {
    message: 'device_mac must be a valid MAC address',
  })
  device_mac: string;

  @IsIP()
  ip_address: string;

  @IsUUID()
  @IsOptional()
  ad_id?: string;
}
