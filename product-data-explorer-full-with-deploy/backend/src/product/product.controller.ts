import { Controller, Get, Param, Post, Body, Query, NotFoundException } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('api/v1/products')
export class ProductController {
  constructor(private svc: ProductService) {}

  @Get()
  async list(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.svc.list(Number(page), Number(limit));
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const p = await this.svc.get(id);
    if (!p) throw new NotFoundException();
    return p;
  }

  @Post()
  async create(@Body() body: any) {
    return this.svc.create(body);
  }

  @Post(':id/refresh')
  async refresh(@Param('id') id: string) {
    const r = await this.svc.triggerRefresh(id);
    if (!r) throw new NotFoundException();
    return r;
  }

  @Post('worker/complete')
  async workerComplete(@Body() body: any) {
    const { productId, updated } = body;
    return this.svc.updateFromScrape(productId, updated);
  }
}
