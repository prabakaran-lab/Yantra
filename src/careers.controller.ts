import { MailService } from './mail.service';
import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

export class CareerDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name: string;

  @IsWorkEmail({ allowPersonal: true })
  email: string;

  @IsString() @MinLength(5) @MaxLength(30)
  phone: string;

  @IsString() @MinLength(2) @MaxLength(120)
  role: string;

  @IsOptional() @IsString() @MaxLength(300)
  link?: string;

  @IsOptional() @IsString() @MaxLength(2000)
  message?: string;
}

@Injectable()
export class CareerService {
  constructor(private readonly mail: MailService) {}
  private readonly dir = join(process.cwd(), 'data');
  private readonly file = join(this.dir, 'applications.json');

  create(dto: CareerDto) {
    const all: unknown[] = existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, { id: all.length + 1, ...dto, createdAt: new Date().toISOString() }], null, 2));
    this.mail.notify('Job application', { ...dto }, process.env.CAREERS_MAIL_TO || 'hr@yantra24x7.com');
    this.mail.confirm('careers', { ...dto }, 'hr@yantra24x7.com');
    return { id: all.length + 1 };
  }
}

@Controller()
export class CareerController {
  constructor(private readonly service: CareerService) {}

  @Post('careers')
  create(@Body() dto: CareerDto) {
    return { message: 'Thank you for applying! Our team will review your application and get in touch.', ...this.service.create(dto) };
  }
}
