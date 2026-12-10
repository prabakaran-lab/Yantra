import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsWorkEmail()
  email: string;

  @IsString() @MinLength(2) @MaxLength(120)
  company: string;

  @IsOptional() @IsString() @MaxLength(20)
  phone?: string;
}
