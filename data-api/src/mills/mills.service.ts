import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mill } from './mills.entity';

// MillService consists of the usual service method implementations mills.
// The services handle the requested data which can be reused accross the application.
@Injectable()
export class MillsService {
  constructor(
    @InjectRepository(Mill)
    private millsRepository: Repository<Mill>,
  ) {}

  // finAll finds all the mills in the database.
  async findAll() {
    return await this.millsRepository.find();
  }

  // findById finds mills in the database with given id.
  async findById(id: string) {
    const mill = await this.millsRepository.findOne({ mill_id: id });

    if (!mill) {
      throw new NotFoundException(`Mill not found with given id: ${id}`);
    }
    return mill;
  }

  // findByName finds mills in the database with given name.
  async findByName(name: string) {
    const mill = await this.millsRepository
      .createQueryBuilder()
      .where('LOWER(name) = LOWER(:name)', { name })
      .getOne();

    if (!mill) {
      throw new NotFoundException(`Mill not found with given name: ${name}`);
    }
    return mill;
  }
}
