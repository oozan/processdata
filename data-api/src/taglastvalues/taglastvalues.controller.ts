import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { TagLastValuesService } from './taglastvalues.service';
import { ApiTags, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ParseDatePipe } from 'src/pipes/parse-date.pipe';
import { TimespanValidator } from 'src/utils/time-span.validator';
import isNumber from 'src/utils/number.utils';
import { ParseOrderByClause } from 'src/pipes/parse-orderby-clause.pipe';

// TagLastValuesController controller receives /taglastvalues endpoint requests for the client.
@ApiTags('Version 2 Tags')
@Controller({ version: '2' })
export class TagLastValuesController {
  constructor(private readonly tagLastValuesService: TagLastValuesService) {}

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/taglastvalues')
  @ApiResponse({
    status: 200,
    description: 'Tags’ last received values',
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
    name: 'page',
    required: false,
    type: Number,
    description: 'starting the index of e.g. 1',
    example: '1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'to the index of e.g. 5',
    example: '5',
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
  // getAll gets the last receiced values with the given parameters and queries.
  async getAll(
    @Param('value') value: string,
    @Query('tags') tags: string,
    @Query('ts_from', ParseDatePipe) ts_from: string,
    @Query('ts_until', ParseDatePipe) ts_until: string,
    @Query('ing_from', ParseDatePipe) ing_from: string,
    @Query('ing_until', ParseDatePipe) ing_until: string,
    @Query('order_by', ParseOrderByClause) orderBy: string,
    @Query('page') page: number,
    @Query('limit') limit: number,
  ) {
    limit = limit > 100 ? 100 : limit;
    const timespanValidator = new TimespanValidator(
      ts_from,
      ts_until,
      ing_from,
      ing_until,
    );
    const [from, until, timespanType] =
      timespanValidator.validateAndInitialize();
    if (isNumber(value)) {
      return this.tagLastValuesService.paginateById(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
        page,
        limit,
      );
    } else {
      return this.tagLastValuesService.paginateByName(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
        page,
        limit,
      );
    }
    /*
    // check if the given value is of number type
    if (isNumber(value)) {
      // find the last received values with given id
      return await this.tagLastValuesService.findById(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
      );
    } else {
      // find the last receiced value with given name
      return await this.tagLastValuesService.findByName(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
      );
    }
    */
  }
}
