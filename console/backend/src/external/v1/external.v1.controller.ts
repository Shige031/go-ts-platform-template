import { Controller, Get, UseFilters } from '@nestjs/common';
import { ExternalV1ExceptionFilter } from './errors/external-v1-exception.filter';
import { FindPublishedItemsUsecase } from './items/find-published-items.usecase';

@UseFilters(ExternalV1ExceptionFilter)
@Controller('myapp/v1')
export class ExternalV1Controller {
  constructor(
    private readonly findPublishedItemsUsecase: FindPublishedItemsUsecase,
  ) {}

  @Get('items')
  async items() {
    const items = await this.findPublishedItemsUsecase.handle();

    return {
      data: { items },
    };
  }
}
