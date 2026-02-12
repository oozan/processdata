import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MillsService } from 'src/mills/mills.service';
import { TagsService } from 'src/tags/tags.service';
import { Repository } from 'typeorm';
import { TagMetadata } from './tagmetadata.entity';

// TagMetadataService consists of the usual service method implementations for the metadata.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class TagMetadataService {
  constructor(
    @Inject(forwardRef(() => MillsService))
    private millsService: MillsService,
    @Inject(forwardRef(() => TagsService))
    private tagsService: TagsService,
    @InjectRepository(TagMetadata)
    private tagMetDataRepository: Repository<TagMetadata>,
  ) {}

  // findByMillIdAndTagId finds the metadata entities with given millId and tagId
  async findByMillIdAndTagId(millId: string, tagId: string, time: string) {
    // Ensures given mill is available
    await this.millsService.findById(millId);

    return await this.findAllByTags(tagId, time);
  }

  // findByMillIdAndTagId finds the metadata entities with given millName and tagId
  async findByMillNameAndTagId(millName: string, tagId: string, time: string) {
    // Ensures given mill is available
    await this.millsService.findByName(millName);

    return await this.findAllByTags(tagId, time);
  }

  // findAllByTags is the core service for handling the requested data from the database.
  private async findAllByTags(tagId: string, time: string) {
    const qb = this.tagMetDataRepository.createQueryBuilder();

    qb.where(`tag_id = ('${tagId}')`);

    if (time) {
      qb.andWhere(`valid_from >= '${time}'`);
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
