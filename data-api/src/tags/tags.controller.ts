import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { TagsService } from './tags.service';
import { ApiResponse, ApiTags, ApiQuery } from '@nestjs/swagger';
import { ParseDatePipe } from 'src/pipes/parse-date.pipe';
import { TimespanValidator } from 'src/utils/time-span.validator';
import { TagValuesService } from 'src/tagvalues/tagvalues.service';
import { ValueDTO } from './dto/values.dto';
import isNumber from 'src/utils/number.utils';
import convertEntitiesToDTOs from 'src/utils/type.converters';
import { ParseOrderByClause } from 'src/pipes/parse-orderby-clause.pipe';

// TagsController controller receives /tags and tags/:tagid/values endpoint requests for the client.

@ApiTags('Version 1 Tags')
@Controller({ version: '1' })
export class TagsController {
  constructor(
    private readonly tagsService: TagsService,
    private readonly tagValuesService: TagValuesService,
  ) {}

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/')
  @ApiQuery({
    name: 'from',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
    example: '2021-08-01 12:30:30',
  })
  @ApiQuery({
    name: 'until',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
    example: '2021-09-01 12:30:30',
  })
  @ApiResponse({
    status: 200,
    description:
      'List of tags and their sources and descriptions for given mill specified in the URL',
  })
  // getAll gets all the tags with the given required parameter and queries.
  async getAll(
    @Param('value') value: string,
    @Query('from', ParseDatePipe) from: string,
    @Query('until', ParseDatePipe) until: string,
  ) {
    const dataParamsValidator = new TimespanValidator(
      from,
      until,
      undefined,
      undefined,
    );
    dataParamsValidator.validateAndInitialize();
    if (isNumber(value)) {
      const tagEntities = await this.tagsService.findAllByMillId(
        value,
        from,
        until,
      );
      return tagEntities;
    } else {
      const tagEntities = await this.tagsService.findAllByMillName(
        value,
        from,
        until,
      );
      return tagEntities;
    }
  }

  @Get('/:tagid/values')
  @ApiQuery({
    name: 'ts_from',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
    example: '2021-08-01 12:30:30',
  })
  @ApiQuery({
    name: 'ts_until',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
    example: '2021-09-01 12:30:30',
  })
  @ApiQuery({
    name: 'ing_from',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
  })
  @ApiQuery({
    name: 'ing_until',
    required: false,
    type: Date,
    description: 'yyyy-MM-dd HH:mm:ss',
  })
  @ApiQuery({
    name: 'order_by',
    required: false,
    type: String,
    description: 'ASC or DESC',
  })
  @ApiResponse({
    status: 200,
    description: 'Get specific tag’s values on specific timespan',
  })
  // getAllValues gets all the tags entities with the given and required parameters and queries.
  async getAllValues(
    @Param('value') value: string,
    @Param('tagid') tagId: string,
    @Query('ts_from', ParseDatePipe) ts_from: string,
    @Query('ts_until', ParseDatePipe) ts_until: string,
    @Query('ing_from', ParseDatePipe) ing_from: string,
    @Query('ing_until', ParseDatePipe) ing_until: string,
    @Query('order_by', ParseOrderByClause) orderBy: string,
  ) {
    const timespanValidator = new TimespanValidator(
      ts_from,
      ts_until,
      ing_from,
      ing_until,
    );
    const [from, until, timespanType] =
      timespanValidator.validateAndInitialize();
    if (isNumber(value)) {
      const tagValuesEntities = await this.tagValuesService.findAllById(
        value,
        tagId,
        from,
        until,
        timespanType,
        orderBy,
      );
      return convertEntitiesToDTOs(tagValuesEntities, ValueDTO);
    } else {
      const tagValuesEntities = await this.tagValuesService.findAllByName(
        value,
        tagId,
        from,
        until,
        timespanType,
        orderBy,
      );
      return convertEntitiesToDTOs(tagValuesEntities, ValueDTO);
    }
  }
}
