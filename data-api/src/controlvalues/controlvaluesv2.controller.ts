import {
  Body,
  Controller,
  Post,
  Param,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { ParseBodyJsonArrayPipe } from 'src/pipes/parse-body-json-array.pipe';
import { ControlValuesService } from './controlvalues.service';
import { ControlValues } from './interfaces/controlvalues.interface';

@ApiTags('Version 2 Mills')
@Controller({ version: '2' })
export class ControlValuesController2 {
  constructor(private readonly controlValuesService: ControlValuesService) {}

  @ApiResponse({
    status: 200,
    description: 'Send control values back to mill',
  })
  @Post('/')
  saveControlValues(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    millId: number,
    @Body(ParseBodyJsonArrayPipe) controlValues: ControlValues[],
  ) {
    this.controlValuesService.saveControlValues(millId, controlValues);
    return { number_of_rows_updated: controlValues.length };
  }
}
