import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';

@Injectable()
export class ProductService {
  private scrapeQueue: Queue;

  constructor(
    @InjectRepository(Product)
    private repo: Repository<Product>,
  ) {
    const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379');
    this.scrapeQueue = new Queue('scrape', { connection });
  }

  async list(page = 1, limit = 20) {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { title: 'ASC' },
    });
    return { page, limit, total, data };
  }

  async get(id: string) {
    const p = await this.repo.findOne({ where: [{ id }, { source_id: id }] });
    return p;
  }

  async create(payload: Partial<Product>) {
    const p = this.repo.create(payload);
    return this.repo.save(p);
  }

  async triggerRefresh(id: string) {
    const p = await this.get(id);
    if (!p) return null;
    const jobId = `scrape:${Buffer.from(p.source_url || p.source_id || p.id).toString('base64')}`;
    await this.scrapeQueue.add('scrape-job', { productId: p.id, url: p.source_url }, { jobId, removeOnComplete: true });
    return { enqueued: true, jobId };
  }

  async updateFromScrape(productId: string, updated: Partial<Product>) {
    const p = await this.repo.findOneBy({ id: productId });
    if (!p) return null;
    Object.assign(p, updated);
    p.last_scraped_at = new Date();
    return this.repo.save(p);
  }
}
