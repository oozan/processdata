import * as request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { MillsModule } from '../src/mills/mills.module';
import { MillsService } from '../src/mills/mills.service';
import { MillDTO } from '../src/mills/dto/mills.dto';
import { NotFoundException } from '@nestjs/common/exceptions';

describe('Mills', () => {
  let app: INestApplication;
  const mills = [new MillDTO('1', 'MILL_1', 'PAPER')];
  const millsService = {
    findAll: () => mills,
    findById: (id: string) => {
      const mill = mills.find((m) => m.mill_id === id);
      if (!mill) throw new NotFoundException();
      return mill;
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [MillsModule],
    })
      .overrideProvider(MillsService)
      .useValue(millsService)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('/GET mills', () => {
    return request(app.getHttpServer())
      .get('/mills')
      .expect(200)
      .expect('Content-Type', /json/)
      .expect(JSON.stringify(millsService.findAll()));
  });

  it('/GET mill', () => {
    const mill = { ...millsService.findById('1') };
    return request(app.getHttpServer())
      .get('/mills/1')
      .expect(200)
      .expect('Content-Type', /json/)
      .expect(mill);
  });

  it('/GET mill with an invalid ID returns an empty array', () => {
    return request(app.getHttpServer())
      .get('/mills/123')
      .expect(200)
      .expect('Content-Type', /json/)
      .expect([]);
  });

  afterAll(async () => {
    await app.close();
  });
});
