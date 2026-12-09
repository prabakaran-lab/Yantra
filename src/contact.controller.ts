import { Body, Controller, Injectable, Post } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MailService } from './mail.service';
import { ContactDto } from './contact.dto';

@Injectable()
export class ContactService {
  constructor(private readonly mail: MailService) {}
  private readonly dir = join(process.cwd(), 'data');
  private readonly file = join(this.dir, 'contacts.json');

  create(dto: ContactDto) {
    const all: unknown[] = existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, { id: all.length + 1, ...dto, createdAt: new Date().toISOString() }], null, 2));
    const pilot = !!(dto.fixFirst || dto.machineCount || dto.machineTypes);
    this.mail.notify(pilot ? 'Pilot PoV request' : 'Contact message', { ...dto });
    this.mail.confirm(pilot ? 'pilot' : 'contact', { ...dto });
    return { id: all.length + 1 };
  }
}

@Controller()
export class ContactController {
  constructor(private readonly service: ContactService) {}

  @Post('contact')
  create(@Body() dto: ContactDto) {
    return { message: 'Thank you! We have your message and will get back to you shortly.', ...this.service.create(dto) };
  }
}
