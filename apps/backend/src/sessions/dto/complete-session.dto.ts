import { IsUUID } from 'class-validator';

export class CompleteSessionDto {
  @IsUUID()
  session_id: string;
}
