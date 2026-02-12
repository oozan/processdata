import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  UseInterceptors,
} from '@nestjs/common';
import { MillsService } from './mills.service';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import isNumber from 'src/utils/number.utils';
import { MillDTO } from './dto/mills.dto';
import convertEntitiesToDTOs from 'src/utils/type.converters';

// Mills controller receives /mills requests for the client.
@UseInterceptors(ClassSerializerInterceptor)
@ApiTags('Version 2 Mills')
@Controller({ version: '2' })
export class MillsController2 {
  constructor(private readonly millsService: MillsService) {}

  // getAll gets all the mill entities
  // with the /mills endpoint.
  @Get('/')
  @ApiResponse({
    status: 200,
    description: 'List of mills that provide data to the database of this API.',
  })
  async getAll() {
    const millEntities = await this.millsService.findAll();
    return convertEntitiesToDTOs(millEntities, MillDTO);
  }

  // getByIdOrName gets mills by id or name
  // with the value given by the /value/mills endpoint.
  @Get(':value')
  @ApiResponse({
    status: 200,
    description:
      'Detailed information for a single site and its data scope. You can use either the site name or a numeric site ID (for example, 101).',
  })
  async getByIdOrName(@Param('value') value: string) {
    if (isNumber(value)) {
      return await this.findById(value);
    } else {
      return await this.findByName(value);
    }
  }

  private async findById(id: string) {
    try {
      return await this.millsService.findById(id);
    } catch (e: any) {
      return [];
    }
  }

  private async findByName(name: string) {
    try {
      return await this.millsService.findByName(name);
    } catch (e: any) {
      return [];
    }
  }
}
