import { Test, TestingModule } from '@nestjs/testing';
import { CatalogoSondasService } from './catalogo-sondas.service';

describe('CatalogoSondasService', () => {
  let service: CatalogoSondasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CatalogoSondasService],
    }).compile();

    service = module.get<CatalogoSondasService>(CatalogoSondasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
