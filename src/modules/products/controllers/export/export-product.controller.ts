import { Controller, Get, Header, Query, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Response } from 'express';

import { FindProductRequestDto } from '../../dtos/request/find-product-request.dto';
import { ExportProductService } from '../../services/export-product.service';
import { ExportProductSwagger } from './export-product.swagger';

@ApiTags('products')
@Controller('products')
export class ExportProductController {
  constructor(private readonly exportProductService: ExportProductService) {}

  @Get('export')
  @ExportProductSwagger()
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="products.csv"')
  async handle(
    @Query() filters: FindProductRequestDto,
    @Res() res: Response,
  ): Promise<void> {
    const csv = await this.exportProductService.execute(filters);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="products.csv"',
    );
    res.send(csv);
  }
}
