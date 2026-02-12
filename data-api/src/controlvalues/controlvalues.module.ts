import { Module } from '@nestjs/common';
import { ControlValuesController } from './controlvalues.controller';
import { ControlValuesService } from './controlvalues.service';
import { ControlValuesController2 } from './controlvaluesv2.controller';

@Module({
  controllers: [ControlValuesController, ControlValuesController2],
  providers: [ControlValuesService],
})
export class ControlValuesModule {}
