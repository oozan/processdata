import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MillsController } from './mills.controller';
import { Mill } from './mills.entity';
import { MillsService } from './mills.service';
import { MillsController2 } from './millsv2.controller';

// Module instance organizes the mills package structure.
@Module({
  imports: [TypeOrmModule.forFeature([Mill])],
  controllers: [MillsController, MillsController2],
  providers: [MillsService],
})
export class MillsModule {}
