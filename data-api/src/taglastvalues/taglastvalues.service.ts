import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { from, map, Observable } from 'rxjs';

import { MillsService } from 'src/mills/mills.service';
import { TimespanType } from 'src/utils/timespantype.enum';
import { Repository } from 'typeorm';
import { TagLastValue } from './taglastvalues.entity';

// TagLastValuesService consists of the usual service method implementations for the last received value.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class TagLastValuesService {
  constructor(
    @Inject(forwardRef(() => MillsService))
    private millsService: MillsService,
    @InjectRepository(TagLastValue)
    private tagLastValuesRepository: Repository<TagLastValue>,
  ) {}

  // findById finds the data with given id.
  async findById(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findTagLastValues(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
    );
  }

  // findById finds the data with given name.
  async findByName(
    millName: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findTagLastValues(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
    );
  }
  // findTagLastValues is the core service for handling the requested data from the database.
  private async findTagLastValues(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    const qb = this.tagLastValuesRepository
      .createQueryBuilder('taglastvalues')
      .leftJoin('taglastvalues.tag', 'tag');

    qb.where('tag.mill_id = :millId', { millId });
    if (tagIds && tagIds.length > 0) {
      const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
      qb.andWhere(`tag.tag_id IN (${tagIdsArray})`);
    }

    if (from && until) {
      if (timespanType == TimespanType.MEASUREMENT.toString()) {
        qb.andWhere(`taglastvalues.ts BETWEEN '${from}' AND '${until}'`);
      } else {
        qb.andWhere(`taglastvalues.ing BETWEEN '${from}' AND '${until}'`);
      }
    }

    if (orderBy) {
      if (timespanType == TimespanType.INGESTION.toString()) {
        qb.orderBy('taglastvalues.ing', orderBy == 'ASC' ? 'ASC' : 'DESC');
      } else {
        qb.orderBy('taglastvalues.ts', orderBy == 'ASC' ? 'ASC' : 'DESC');
      }
    }

    try {
      return await qb.getMany();
    } catch (e: any) {
      throw new HttpException(
        { error: 'Please check the query paramters' },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // paginateById paginates the data with given id.
  async paginateById(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
    page: number,
    limit: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findPaginate(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
      page,
      limit,
    );
  }

  // paginateByName paginates the data with given name.
  async paginateByName(
    millName: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
    page: number,
    limit: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findPaginate(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
      page,
      limit,
    );
  }

  // findPaginate is the core service for handling the requested paginated data from the database.
  private async findPaginate(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
    page: number,
    limit: number,
  ) {
    const qb = this.tagLastValuesRepository
      .createQueryBuilder('taglastvalues')
      .leftJoin('taglastvalues.tag', 'tag');

    qb.where('tag.mill_id = :millId', { millId });
    if (tagIds && tagIds.length > 0) {
      const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
      qb.andWhere(`tag.tag_id IN (${tagIdsArray})`);
    }

    if (from && until) {
      if (timespanType == TimespanType.MEASUREMENT.toString()) {
        qb.andWhere(`taglastvalues.ts BETWEEN '${from}' AND '${until}'`);
      } else {
        qb.andWhere(`taglastvalues.ing BETWEEN '${from}' AND '${until}'`);
      }
    }

    if (orderBy) {
      if (timespanType == TimespanType.INGESTION.toString()) {
        qb.orderBy('taglastvalues.ing', orderBy == 'ASC' ? 'ASC' : 'DESC');
      } else {
        qb.orderBy('taglastvalues.ts', orderBy == 'ASC' ? 'ASC' : 'DESC');
      }
    }
    try {
      return await paginate(qb, { page, limit });
    } catch (e: any) {
      throw new HttpException(
        { error: 'Please check the query paramters' },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
