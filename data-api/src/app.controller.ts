import { Controller, Get, Version } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Api Versions')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Version('1')
  @Get()
  getVersion() {
    return this.appService.getVersion();
  }
  @Version('2')
  @Get()
  getVersion2() {
    return this.appService.getVersion2();
  }
}
