import { forwardRef, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MillsService } from 'src/mills/mills.service';
import { Repository } from 'typeorm';
import { Tag } from './tags.entity';

// TagsService consists of the usual service method implementations for the tags.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class TagsService {
  constructor(
    @Inject(forwardRef(() => MillsService))
    private millsService: MillsService,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
  ) {}

  // findAllByMillId finds all the tags entities in the database with given millId.
  async findAllByMillId(millId: string, from: string, until: string) {
    const mill = await this.millsService.findById(millId);
    return this.findTags(mill.mill_id, from, until);
  }

  // findAllByMillName finds all the tags entities in the database with given millName.
  async findAllByMillName(millName: string, from: string, until: string) {
    const mill = await this.millsService.findByName(millName);
    return this.findTags(mill.mill_id, from, until);
  }

  // findTags is the core service for handling the requested data from the database.
  private async findTags(millId: string, from: string, until: string) {
    const qb = this.tagsRepository
      .createQueryBuilder('tag')
      .leftJoin('tag.values', 'val')
      .where('tag.mill_id = :millId', { millId });

    if (from && until) {
      qb.andWhere(`val.ts BETWEEN '${from}' AND '${until}'`);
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
