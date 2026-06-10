import { Test, TestingModule } from '@nestjs/testing';
import { CatalogoSondasController } from './catalogo-sondas.controller';

describe('CatalogoSondasController', () => {
  let controller: CatalogoSondasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CatalogoSondasController],
    }).compile();

    controller = module.get<CatalogoSondasController>(CatalogoSondasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
