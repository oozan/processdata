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
@ApiTags('Version 2 Tags')
@Controller({ version: '2' })
export class TagValuesController2 {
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
    name: 'gap_fill_period',
    required: false,
    type: Number,
    description: 'Fills the missing values',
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
    @Query('gap_fill_period') gapFill: number,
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
      return this.tagValuesService.paginateById(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
        gapFill,
        page,
        limit,
      );
    } else {
      return this.tagValuesService.paginateByName(
        value,
        tags,
        from,
        until,
        timespanType,
        orderBy,
        gapFill,
        page,
        limit,
      );
    }
    /*
      if (isNumber(value)) {
        return await this.tagValuesService.findAllById(
          value,
          tags,
          from,
          until,
          timespanType,
          orderBy,
        );
      } else {
        return await this.tagValuesService.findAllByName(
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
  @Get('aggr-val/weekly')
  @ApiResponse({
    status: 200,
    description: 'Get specific tag’s values weekly aggregated avarages',
  })
  @ApiQuery({
    name: 'tags',
    required: false,
    type: String,
    description:
      'Either a comma-separated ‘list tag1,tag2,tag3’ or single value ‘tag’ for “starts with” wildcard search – values entered without the single quotes',
  })
  @ApiQuery({
    name: 'weekly_avg',
    required: false,
    type: Number,
    description: 'Find the weekly avarage aggregates',
    example: '1',
  })
  @ApiQuery({
    name: 'weekly_min',
    required: false,
    type: Number,
    description: 'Find the weekly minimum aggregates',
  })
  @ApiQuery({
    name: 'weekly_max',
    required: false,
    type: Number,
    description: 'Find the weekly maximum aggregates',
  })
  // findAggrWeekly finds all the aggregated avarage, minmum or maximum weekly values with the given and required parameters and queries.
  async findAggrWeekly(
    @Param('value') value: string,
    @Query('tags') tags: string,
    @Query('weekly_avg') weekly_avg: number,
    @Query('weekly_min') weekly_min: number,
    @Query('weekly_max') weekly_max: number,
  ) {
    if (isNumber(value)) {
      if (weekly_avg) {
        return await this.aggrService.findWeeklyAvgById(
          value,
          tags,
          weekly_avg,
          weekly_min,
          weekly_max,
        );
      }
      if (weekly_min) {
        return await this.aggrService.findWeeklyMinById(
          value,
          tags,
          weekly_avg,
          weekly_min,
          weekly_max,
        );
      }
    }
    if (weekly_max) {
      return await this.aggrService.findWeeklyMaxById(
        value,
        tags,
        weekly_avg,
        weekly_min,
        weekly_max,
      );
    } else if (value) {
      return await this.aggrService.findWeeklyAvgByName(
        value,
        tags,
        weekly_avg,
        weekly_min,
        weekly_max,
      );
    } else if (value) {
      return await this.aggrService.findWeeklyMinByName(
        value,
        tags,
        weekly_avg,
        weekly_min,
        weekly_max,
      );
    } else if (value) {
      return await this.aggrService.findWeeklyMaxByName(
        value,
        tags,
        weekly_avg,
        weekly_min,
        weekly_max,
      );
    }
  }
  @Get('aggr-val/daily')
  @ApiResponse({
    status: 200,
    description: 'Get specific tag’s values daily aggregated avarages',
  })
  @ApiQuery({
    name: 'tags',
    required: false,
    type: String,
    description:
      'Either a comma-separated ‘list tag1,tag2,tag3’ or single value ‘tag’ for “starts with” wildcard search – values entered without the single quotes',
  })
  @ApiQuery({
    name: 'daily_avg',
    required: false,
    type: Number,
    description: 'Find the daily avarage aggregates',
    example: '1',
  })
  @ApiQuery({
    name: 'daily_min',
    required: false,
    type: Number,
    description: 'Find the daily minimum aggregates',
  })
  @ApiQuery({
    name: 'daily_max',
    required: false,
    type: Number,
    description: 'Find the daily maximum aggregates',
  })
  // findAggrDaily finds all the aggregated avarage, minmum or maximum daily values with the given and required parameters and queries.
  async findAggrDaily(
    @Param('value') value: string,
    @Query('tags') tags: string,
    @Query('daily_avg') daily_avg: number,
    @Query('daily_min') daily_min: number,
    @Query('daily_max') daily_max: number,
  ) {
    if (isNumber(value)) {
      if (daily_avg) {
        return await this.aggrService.findDailyAvgById(
          value,
          tags,
          daily_avg,
          daily_min,
          daily_max,
        );
      }
      if (daily_min) {
        return await this.aggrService.findDailyMinById(
          value,
          tags,
          daily_avg,
          daily_min,
          daily_max,
        );
      }
    }
    if (daily_max) {
      return await this.aggrService.findDailyMaxById(
        value,
        tags,
        daily_avg,
        daily_min,
        daily_max,
      );
    } else if (value) {
      return await this.aggrService.findDailyAvgByName(
        value,
        tags,
        daily_avg,
        daily_min,
        daily_max,
      );
    } else if (value) {
      return await this.aggrService.findDailyMinByName(
        value,
        tags,
        daily_avg,
        daily_min,
        daily_max,
      );
    } else if (value) {
      return await this.aggrService.findDailyMaxByName(
        value,
        tags,
        daily_avg,
        daily_min,
        daily_max,
      );
    }
  }
}
