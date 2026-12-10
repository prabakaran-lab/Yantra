import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from './work-email';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MailService } from './mail.service';

/** Lead from the ROI calculators: the visitor's details unlock the full report, and sales gets their numbers. */
export const PURPOSES = ['Reduce idle time and downtime', 'Improve OEE and output', 'Part traceability and quality', 'Cut energy or gas cost', 'Building a business case or budget', 'Just exploring'];

export class RoiLeadDto {
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsOptional() @IsString() @MaxLength(120) company?: string;
  @IsOptional() @IsWorkEmail() @MaxLength(120) email?: string;
  @IsString() @MinLength(6) @MaxLength(30) phone: string;
  @IsOptional() @IsIn(PURPOSES) purpose?: string;
  @IsIn(['CNC ROI calculator', 'Rotomolding ROI calculator']) calculator: string;
  @IsOptional() @IsString() @MaxLength(40) estimate?: string;
  @IsOptional() @IsString() @MaxLength(3000) details?: string;
}

@Injectable()
export class RoiLeadService {
  constructor(private readonly mail: MailService) {}
  private readonly dir = join(process.cwd(), 'data');
  private readonly file = join(this.dir, 'roi-leads.json');

  create(dto: RoiLeadDto) {
    const all: unknown[] = existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, { id: all.length + 1, ...dto, createdAt: new Date().toISOString() }], null, 2));
    this.mail.notify('ROI calculator lead', { ...dto });
    this.mail.confirm('roi', { ...dto });
    return { id: all.length + 1 };
  }
}

@Controller()
export class RoiLeadController {
  constructor(private readonly service: RoiLeadService) {}

  @Post('roi-lead')
  create(@Body() dto: RoiLeadDto) {
    return { message: 'Thank you. Your report is on its way, and our team will call you within one working day.', ...this.service.create(dto) };
  }
}
