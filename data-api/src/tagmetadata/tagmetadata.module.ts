import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mill } from 'src/mills/mills.entity';
import { MillsService } from 'src/mills/mills.service';
import { Tag } from 'src/tags/tags.entity';
import { TagsService } from 'src/tags/tags.service';
import { TagMetadataController } from './tagmetadata.controller';
import { TagMetadata } from './tagmetadata.entity';
import { TagMetadataService } from './tagmetadata.service';
import { TagMetadataController2 } from './tagmetadatav2.controller';

// Module instance organizes the metadata package structure.
@Module({
  imports: [TypeOrmModule.forFeature([TagMetadata, Mill, Tag])],
  controllers: [TagMetadataController, TagMetadataController2],
  providers: [MillsService, TagsService, TagMetadataService],
})
export class TagMetadataModule {}
