import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';

export class ContactDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsOptional() @IsString() @MaxLength(120)
  company?: string;

  @IsWorkEmail()
  email: string;

  @IsString() @MinLength(5) @MaxLength(30)
  phone: string;

  @IsOptional() @IsString() @MaxLength(2000)
  message?: string;

  @IsOptional() @IsIn(['Idle machines', 'Breakdowns', 'Quality and traceability', 'Paperwork', 'Energy cost', 'Not sure yet'])
  fixFirst?: string;

  @IsOptional() @IsIn(['1-4', '5-20', '21-50', '50+'])
  machineCount?: string;

  @IsOptional() @IsString() @MaxLength(200)
  machineTypes?: string;
}
