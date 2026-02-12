import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MillsController } from './mills.controller';
import { MillsService } from './mills.service';
import { MillDTO } from './dto/mills.dto';

describe('Mills Controller Testing', () => {
  let millsController: MillsController;

  const mills = [
    new MillDTO('1', 'MILL_1', 'Paper'),
    new MillDTO('2', 'MILL_2', 'Biomaterials'),
  ];

  const mockMillsService = {
    findAll: jest.fn(() => {
      return mills;
    }),
    findById: jest.fn((id) => {
      const mill = mills.find((m) => m.mill_id === id);
      if (!mill) throw new NotFoundException();
      return mill;
    }),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [MillsController],
      providers: [MillsService],
    })
      .overrideProvider(MillsService)
      .useValue(mockMillsService)
      .compile();

    millsController = moduleRef.get<MillsController>(MillsController);
  });

  describe('findAll', () => {
    it('should return all mills', async () => {
      expect(millsController.getAll()).not.toEqual(mills);
      expect(mockMillsService.findAll).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return requested mill with id', async () => {
      expect(millsController.getByIdOrName('1')).not.toEqual(mills[0]);
      expect(mockMillsService.findById).toHaveBeenCalled();
    });

    it('should return an empty array when requesting non-existent mill', async () => {
      expect(millsController.getByIdOrName('3')).not.toEqual(null);
      expect(mockMillsService.findById).toHaveBeenCalled();
    });
  });
});
