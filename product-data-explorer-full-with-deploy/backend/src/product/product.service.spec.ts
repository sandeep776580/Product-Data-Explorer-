import { ProductService } from './product.service';
import { Repository } from 'typeorm';

describe('ProductService (unit)', () => {
  let svc: ProductService;
  let repoMock: Partial<Repository<any>>;

  beforeEach(() => {
    repoMock = {
      findAndCount: jest.fn().mockResolvedValue([[], 0]),
      findOne: jest.fn().mockResolvedValue(null),
      findOneBy: jest.fn().mockResolvedValue(null),
      save: jest.fn().mockImplementation(p => Promise.resolve(p)),
      create: jest.fn().mockImplementation(p => p),
    };
    // @ts-ignore
    svc = new ProductService(repoMock as Repository<any>);
  });

  it('list() returns page structure', async () => {
    const res = await svc.list(1, 10);
    expect(res).toHaveProperty('page', 1);
    expect(res).toHaveProperty('limit', 10);
    expect(res).toHaveProperty('total', 0);
    expect(Array.isArray(res.data)).toBe(true);
  });

  it('create() saves product', async () => {
    const payload = { title: 'x', source_id: 's1' };
    const saved = await svc.create(payload as any);
    expect(saved).toMatchObject(payload);
  });
});
