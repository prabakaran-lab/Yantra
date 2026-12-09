import { ConflictException, Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { RegisterDto } from './register.dto';

interface Registration extends RegisterDto {
  id: number;
  createdAt: string;
}

@Injectable()
export class RegistrationService {
  private readonly file = join(process.cwd(), 'data', 'registrations.json');

  private load(): Registration[] {
    return existsSync(this.file) ? JSON.parse(readFileSync(this.file, 'utf8')) : [];
  }

  register(dto: RegisterDto) {
    const all = this.load();
    if (all.some((r) => r.email.toLowerCase() === dto.email.toLowerCase())) {
      throw new ConflictException('This email is already registered.');
    }
    const entry: Registration = { id: all.length + 1, ...dto, createdAt: new Date().toISOString() };
    mkdirSync(join(process.cwd(), 'data'), { recursive: true });
    writeFileSync(this.file, JSON.stringify([...all, entry], null, 2));
    return { id: entry.id };
  }

  count() {
    return this.load().length;
  }
}
