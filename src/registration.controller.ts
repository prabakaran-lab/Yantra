import { Body, Controller, Get, Post } from '@nestjs/common';
import { RegisterDto } from './register.dto';
import { RegistrationService } from './registration.service';

@Controller()
export class RegistrationController {
  constructor(private readonly service: RegistrationService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return { message: 'Registered! See you at the event.', ...this.service.register(dto) };
  }

  @Get('stats')
  stats() {
    return { registered: this.service.count() };
  }
}
