import { Body, Controller, Post } from '@nestjs/common';
import { MeetingDto } from './meeting.dto';
import { MeetingService } from './meeting.service';

@Controller()
export class MeetingController {
  constructor(private readonly service: MeetingService) {}

  @Post('meetings')
  create(@Body() dto: MeetingDto) {
    return { message: 'Thanks! We will confirm a time slot by e-mail before the show.', ...this.service.create(dto) };
  }
}
