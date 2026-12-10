import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';
import { Type } from 'class-transformer';

export const MACHINE_TYPES = ['Rotomoulding', 'Injection moulding', 'CNC machining and sheet metal', 'Other'];
export const PREFERRED_DAYS = ['Any day', 'Tue 17 Nov', 'Wed 18 Nov', 'Thu 19 Nov'];

export class MeetingDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsString() @MinLength(2) @MaxLength(120)
  company: string;

  @IsWorkEmail()
  email: string;

  @IsOptional() @IsString() @MaxLength(30)
  phone?: string;

  @IsOptional() @IsString() @MaxLength(80)
  country?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10000)
  machines?: number;

  @IsOptional() @IsIn(MACHINE_TYPES)
  machineType?: string;

  @IsOptional() @IsIn(PREFERRED_DAYS)
  preferredDay?: string;

  @IsOptional() @IsString() @MaxLength(1000)
  notes?: string;
}
