import { MailService } from './mail.service';
import { Module } from '@nestjs/common';
import { RegistrationController } from './registration.controller';
import { RegistrationService } from './registration.service';
import { MeetingController } from './meeting.controller';
import { MeetingService } from './meeting.service';
import { ContactController, ContactService } from './contact.controller';
import { CareerController, CareerService } from './careers.controller';
import { RoiLeadController, RoiLeadService } from './roi-lead.controller';
import { ChatController } from './chat/chat.controller';
import { ChatService } from './chat/chat.service';
import { ImtexController, ImtexService } from './imtex.controller';

@Module({
  controllers: [RegistrationController, MeetingController, ContactController, CareerController, ChatController, RoiLeadController, ImtexController],
  providers: [MailService, RegistrationService, MeetingService, ContactService, CareerService, ChatService, RoiLeadService, ImtexService],
})
export class AppModule {}
