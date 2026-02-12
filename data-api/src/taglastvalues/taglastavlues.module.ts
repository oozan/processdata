import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mill } from 'src/mills/mills.entity';
import { MillsService } from 'src/mills/mills.service';
import { TagLastValuesController } from './taglastvalues.controller';
import { TagLastValue } from './taglastvalues.entity';
import { TagLastValuesService } from './taglastvalues.service';

// Module instance organizes the tags_last_received_values package structure.
@Module({
  imports: [TypeOrmModule.forFeature([TagLastValue, Mill])],
  controllers: [TagLastValuesController],
  providers: [MillsService, TagLastValuesService],
})
export class TagLastValuesModule {}
