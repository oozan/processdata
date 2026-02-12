import { Controller, Get, Param, Query } from '@nestjs/common';
import { TagMetadataService } from './tagmetadata.service';
import { ApiTags, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ParseDatePipe } from '../pipes/parse-date.pipe';
import { TagMetadataDTO } from './dto/tagmetadata.dto';
import isNumber from 'src/utils/number.utils';
import convertEntitiesToDTOs from 'src/utils/type.converters';

// TagMetadataController controller receives /taglastvalues requests for the client.
@ApiTags('Version 2 Tags')
@Controller({ version: '2' })
export class TagMetadataController2 {
  constructor(private readonly tagMetadataService: TagMetadataService) {}

  @Get('/')
  @ApiQuery({
    name: 'time',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
    example: '2021-08-01 12:30:30',
  })
  @ApiResponse({
    status: 200,
    description: 'Get specific tag’s metadata',
  })
  // getAll gets the metadata entities given by id or name.
  async getAll(
    @Param('value') value: string,
    @Param('tagid') tagId: string,
    @Query('time', ParseDatePipe) time: string,
  ) {
    if (isNumber(value)) {
      const metadataEntities =
        await this.tagMetadataService.findByMillIdAndTagId(value, tagId, time);
      return convertEntitiesToDTOs(metadataEntities, TagMetadataDTO);
    } else {
      const metadataEntities =
        await this.tagMetadataService.findByMillNameAndTagId(
          value,
          tagId,
          time,
        );
      return convertEntitiesToDTOs(metadataEntities, TagMetadataDTO);
    }
  }
}
