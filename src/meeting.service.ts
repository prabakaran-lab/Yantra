import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MailService } from './mail.service';
import { MeetingDto } from './meeting.dto';

interface MeetingRequest extends MeetingDto {
  id: number;
  createdAt: string;
}

@Injectable()
export class MeetingService {
  constructor(private readonly mail: MailService) {}
  private readonly dir = join(process.cwd(), 'data');
  private readonly file = join(this.dir, 'meetings.json');

  private load(): MeetingRequest[] {
    return existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
  }

  create(dto: MeetingDto) {
    const all = this.load();
    const entry: MeetingRequest = { id: all.length + 1, ...dto, createdAt: new Date().toISOString() };
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, entry], null, 2));
    this.mail.notify('Meeting request', { ...entry });
    this.mail.confirm('meeting', { ...entry });
    return { id: entry.id };
  }
}
