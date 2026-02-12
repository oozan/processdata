import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mill } from 'src/mills/mills.entity';
import { MillsService } from 'src/mills/mills.service';
import { TagValue } from 'src/tagvalues/tagvalues.entity';
import { TagValuesService } from 'src/tagvalues/tagvalues.service';
import { TagsController } from './tags.controller';
import { Tag } from './tags.entity';
import { TagsService } from './tags.service';
import { TagsController2 } from './tagsv2.controller';

// Module instance organizes the metadata package structure.
@Module({
  imports: [TypeOrmModule.forFeature([Mill, Tag, TagValue])],
  controllers: [TagsController, TagsController2],
  providers: [TagsService, MillsService, TagValuesService],
})
export class TagsModule {}
