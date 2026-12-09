import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsEmail()
  email: string;

  @IsString() @MinLength(2) @MaxLength(120)
  company: string;

  @IsOptional() @IsString() @MaxLength(20)
  phone?: string;
}
