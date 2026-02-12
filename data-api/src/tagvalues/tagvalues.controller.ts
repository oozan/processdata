import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { TagValuesService, AggrService } from './tagvalues.service';
import { ApiTags, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ParseDatePipe } from 'src/pipes/parse-date.pipe';
import { TimespanValidator } from 'src/utils/time-span.validator';
import isNumber from 'src/utils/number.utils';
import { ParseOrderByClause } from 'src/pipes/parse-orderby-clause.pipe';

// TagValuesController controller receives /tagvalues/ and /aggr-val/weekly
// and aggr-val/daily endpoint requests for the client.
@ApiTags('Version 1 Tags')
@Controller({ version: '1' })
export class TagValuesController {
  constructor(
    private readonly tagValuesService: TagValuesService,
    private readonly aggrService: AggrService,
  ) {}

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/tagvalues')
  @ApiResponse({
    status: 200,
    description: 'All tags’ values',
  })
  @ApiQuery({
    name: 'tags',
    required: false,
    type: String,
    description:
      'Either a comma-separated ‘list tag1,tag2,tag3’ or single value ‘tag’ for “starts with” wildcard search – values entered without the single quotes',
  })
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
  // getAll gets all the tag values with the given and required parameters and queries.
  async getAll(
    @Param('value') value: string,
    @Query('tags') tags: string,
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
      return this.tagValuesService.findAllById(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
      );
    } else {
      return this.tagValuesService.findAllByName(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
      );
    }
  }
}
