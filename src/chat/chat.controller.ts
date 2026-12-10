import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { IsWorkEmail } from '../work-email';
import type { Request, Response } from 'express';
import { ChatService } from './chat.service';

const SID = /^[A-Za-z0-9_-]{16,64}$/;

export class ChatDto {
  @IsString() @Matches(SID) sessionId: string;
  @IsString() @MinLength(1) @MaxLength(1200) message: string;
  @IsOptional() @IsString() @MaxLength(200) page?: string;
}
export class ChatContactDto {
  @IsString() @Matches(SID) sessionId: string;
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @IsString() @MinLength(6) @MaxLength(30) phone: string;
  @IsOptional() @IsWorkEmail() @MaxLength(200) email?: string;
  @IsOptional() @IsString() @MaxLength(200) company?: string;
  @IsOptional() @IsString() @MaxLength(200) page?: string;
}
export class ChatEndDto {
  @IsString() @Matches(SID) sessionId: string;
}

const ip = (req: Request) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('status')
  status() { return { ai: this.chat.aiOn }; }

  /** streams the answer as server-sent events: {t:"..."} pieces, then {done:true} */
  @Post()
  async send(@Body() dto: ChatDto, @Req() req: Request, @Res() res: Response) {
    const s = this.chat.session(dto.sessionId, ip(req), dto.page);
    const bad = !this.chat.allow(ip(req)) ? 'You are sending messages very quickly. Please wait a minute and try again.' : this.chat.check(s, dto.message);
    res.status(200).set({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.flushHeaders();
    const send = (o: object) => res.write(`data: ${JSON.stringify(o)}\n\n`);
    if (bad) { send({ t: bad }); send({ done: true }); return res.end(); }
    let closed = false;
    res.on('close', () => { closed = true; });
    for await (const piece of this.chat.reply(s, dto.message.trim())) { if (!closed) send({ t: piece }); }
    if (!closed) { send({ done: true }); res.end(); }
  }

  @Post('contact')
  contact(@Body() dto: ChatContactDto, @Req() req: Request) {
    const s = this.chat.session(dto.sessionId, ip(req), dto.page);
    this.chat.saveContact(s, { name: dto.name, phone: dto.phone, email: dto.email ?? '', company: dto.company ?? '' });
    return { ok: true };
  }

  /** sent by the browser (sendBeacon) when the visitor leaves: emails the transcript */
  @Post('end')
  @HttpCode(204)
  end(@Body() dto: ChatEndDto, @Req() req: Request) {
    this.chat.end(this.chat.session(dto.sessionId, ip(req)), 'closed');
  }
}
