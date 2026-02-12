import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';

import { MillsService } from 'src/mills/mills.service';
import { TimespanType } from 'src/utils/timespantype.enum';
import { Repository } from 'typeorm';
import { AggrDaily, AggrWeekly, TagValue } from './tagvalues.entity';

// TagValuesService consists of the usual service method implementations for the tag values.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class TagValuesService {
  constructor(
    @Inject(forwardRef(() => MillsService))
    private millsService: MillsService,
    @InjectRepository(TagValue)
    private tagValuesRepository: Repository<TagValue>,
  ) {}
  // findAllById finds tag values in the database with given millid.
  async findAllById(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findTagValues(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
    );
  }
  // findAllByName finds tag values in the database with given millname.
  async findAllByName(
    millName: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findTagValues(
      mill.mill_id,
      tagIds,
      from,
      until,
      timespanType,
      orderBy,
    );
  }
  // findTagValues is the core service for handling the requested tag values from the database.
  private async findTagValues(
    millId: string,
    tagIds: string,
    from: string,
    until: string,
    timespanType: string,
    orderBy: string,
  ) {
    const qb = this.tagValuesRepository.createQueryBuilder('processdata');

    qb.where('processdata.mill_id = :millId', { millId });
    if (tagIds && tagIds.length > 0) {
      const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
      qb.andWhere(`processdata.tag_id IN (${tagIdsArray})`);
    }

    if (from && until) {
      if (timespanType == TimespanType.MEASUREMENT.toString()) {
        qb.andWhere(`processdata.ts BETWEEN :from AND :until`, {
          from,
          until,
        });
      } else {
        qb.andWhere(`processdata.ing BETWEEN :from AND :until`, {
          from,
          until,
        });
      }
    }

    if (orderBy) {
      if (timespanType == TimespanType.INGESTION.toString()) {
        qb.orderBy('processdata.ing', orderBy == 'ASC' ? 'ASC' : 'DESC');
      } else {
        qb.orderBy('processdata.ts', orderBy == 'ASC' ? 'ASC' : 'DESC');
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
    gapFill: number,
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
      gapFill,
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
    gapFill: number,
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
      gapFill,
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
    gapFill: number,
    page: number,
    limit: number,
  ) {
    const qb = this.tagValuesRepository
      .createQueryBuilder('tagvalues')
      .where('tagvalues.mill_id = :millId', { millId });

    if (tagIds && tagIds.length > 0) {
      const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
      qb.andWhere(`tagvalues.tag_id IN (${tagIdsArray})`);
    }

    if (gapFill && from && until) {
      return this.tagValuesRepository.query(`SELECT
      time_bucket_gapfill('${gapFill} min', ts) as min,
      tag_id,
      locf(AVG(CAST(val AS NUMERIC(12,4)))) AS data_value
    FROM processdata
    WHERE
      ts BETWEEN '${from}' AND '${until}'
    GROUP BY min, tag_id;`);
    }

    if (from && until) {
      if (timespanType == TimespanType.MEASUREMENT.toString()) {
        qb.andWhere(`tagvalues.ts BETWEEN :from AND :until`, {
          from,
          until,
        });
      } else {
        qb.andWhere(`tagvalues.ing BETWEEN :from AND :until`, {
          from,
          until,
        });
      }
    }

    if (orderBy) {
      if (timespanType == TimespanType.INGESTION.toString()) {
        qb.orderBy('tagvalues.ing', orderBy == 'ASC' ? 'ASC' : 'DESC');
      } else {
        qb.orderBy('tagvalues.ts', orderBy == 'ASC' ? 'ASC' : 'DESC');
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

// AggrService consists of the usual service method implementations for the aggregated values.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class AggrService {
  constructor(
    @Inject(forwardRef(() => MillsService))
    private millsService: MillsService,
    @InjectRepository(AggrWeekly)
    private aggrWeek: Repository<AggrWeekly>,
    @InjectRepository(AggrDaily)
    private aggrDay: Repository<AggrDaily>,
  ) {}
  // findWeeklyAvgById finds weeekly avarage aggregates in the database with given millid.
  async findWeeklyAvgById(
    millId: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  // findWeeklyAvgByName finds weeekly avarage aggregates in the database with given millname.
  async findWeeklyAvgByName(
    millName: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  // findWeeklyMinById finds weekly minimum aggregates in the database with given millid.
  async findWeeklyMinById(
    millId: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  // findWeeklyMinByName finds weeekly minimum aggregates in the database with given millname.
  async findWeeklyMinByName(
    millName: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  // findWeeklyMaxById finds weeekly maximum aggregates in the database with given millid.
  async findWeeklyMaxById(
    millId: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  // findWeeklyMaxByName finds weeekly maximum aggregates in the database with given millname.
  async findWeeklyMaxByName(
    millName: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrWeekValues(
      mill.mill_id,
      tagIds,
      weekAvg,
      weekMin,
      weekMax,
    );
  }
  /* Daily Aggregates */

  // findDailyAvgById finds daily avarage aggregates in the database with given millid.
  async findDailyAvgById(
    millId: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findDailyAvgByName finds daily avarage aggregates in the database with given millname.
  async findDailyAvgByName(
    millName: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findDailyMinById finds daily minimum aggregates in the database with given millid.
  async findDailyMinById(
    millId: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findDailyMinByName finds daily minimum aggregates in the database with given millname.
  async findDailyMinByName(
    millName: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findDailyMaxById finds daily maximum aggregates in the database with given millid.
  async findDailyMaxById(
    millId: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findById(millId);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findDailyMaxByName finds daily maximum aggregates in the database with given millname.
  async findDailyMaxByName(
    millName: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    // Ensures given mill is available
    const mill = await this.millsService.findByName(millName);

    return await this.findAggrDailyValues(
      mill.mill_id,
      tagIds,
      dayAvg,
      dayMin,
      dayMax,
    );
  }
  // findAggrWeekValues is the core service for handling the requested weekly aggregared values from the database.
  private async findAggrWeekValues(
    millId: string,
    tagIds: string,
    weekAvg: number,
    weekMin: number,
    weekMax: number,
  ) {
    const qb = this.aggrWeek.createQueryBuilder('weekly');

    if (weekAvg == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.avg')
          .where(`weekly.tag_id IN (${tagIdsArray})`)
          .orderBy('weekly.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, avg
        FROM processdata_aggr_weekly WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.avg')
          .orderBy('weekly.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, avg
        FROM processdata_aggr_weekly ORDER BY date`);*/
      }
    }

    if (weekMin == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.min')
          .where(`weekly.tag_id IN (${tagIdsArray})`)
          .orderBy('weekly.date');
        /*return this.aggrVal.query(`SELECT tag_id, date, min
        FROM processdata_aggr_weekly WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.min')
          .orderBy('weekly.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, min
        FROM processdata_aggr_weekly ORDER BY date`);*/
      }
    }

    if (weekMax == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.max')
          .where(`weekly.tag_id IN (${tagIdsArray})`)
          .orderBy('weekly.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, max
        FROM processdata_aggr_weekly WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('weekly.tag_id')
          .addSelect('weekly.date')
          .addSelect('weekly.max')
          .orderBy('weekly.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, max
        FROM processdata_aggr_weekly ORDER BY date`);*/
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
    /**        */
  }
  // findAggrDailyValues is the core service for handling the requested daily aggregared values from the database.
  private async findAggrDailyValues(
    millId: string,
    tagIds: string,
    dayAvg: number,
    dayMin: number,
    dayMax: number,
  ) {
    const qb = this.aggrDay.createQueryBuilder('daily');

    if (dayAvg == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.avg')
          .where(`daily.tag_id IN (${tagIdsArray})`)
          .orderBy('daily.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, avg
        FROM processdata_aggr_daily WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.avg')
          .orderBy('daily.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, avg
        FROM processdata_aggr_daily ORDER BY date`);*/
      }
    }

    if (dayMin == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.min')
          .where(`daily.tag_id IN (${tagIdsArray})`)
          .orderBy('daily.date');
        /*return this.aggrVal.query(`SELECT tag_id, date, min
        FROM processdata_aggr_daily WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.min')
          .orderBy('daily.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, min
        FROM processdata_aggr_daily ORDER BY date`);*/
      }
    }

    if (dayMax == 1) {
      if (tagIds && tagIds.length > 0) {
        const tagIdsArray = tagIds.split(',').map((str) => `'${str}'`);
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.max')
          .where(`daily.tag_id IN (${tagIdsArray})`)
          .orderBy('daily.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, max
        FROM processdata_aggr_daily WHERE tag_id IN (${tagIdsArray}) ORDER BY date`);*/
      } else {
        qb.select('daily.tag_id')
          .addSelect('daily.date')
          .addSelect('daily.max')
          .orderBy('daily.date');
        /*
        return this.aggrVal.query(`SELECT tag_id, date, max
        FROM processdata_aggr_daily ORDER BY date`);*/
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
}
