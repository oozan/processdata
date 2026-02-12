import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mill } from 'src/mills/mills.entity';
import { MillsService } from 'src/mills/mills.service';
import { TagValuesController } from './tagvalues.controller';
import { AggrDaily, AggrWeekly, TagValue } from './tagvalues.entity';
import { TagValuesService, AggrService } from './tagvalues.service';
import { TagValuesController2 } from './tagvaluesv2.controller';

// Module instance organizes the metadata package structure.
@Module({
  imports: [TypeOrmModule.forFeature([TagValue, AggrWeekly, AggrDaily, Mill])],
  controllers: [TagValuesController, TagValuesController2],
  providers: [MillsService, TagValuesService, AggrService],
})
export class TagValuesModule {}
