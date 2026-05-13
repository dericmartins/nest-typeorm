import { PartialType } from '@nestjs/swagger';

import { SaveProductRequestDto } from './save-product-request.dto';

export class UpdateProductRequestDto extends PartialType(
  SaveProductRequestDto,
) {}
