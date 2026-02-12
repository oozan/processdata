import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ParseOrderByClause implements PipeTransform {
  orderByValues = ['ASC', 'DESC'];
  transform(value: string, metadata: ArgumentMetadata) {
    if (metadata.type !== 'query') {
      throw new BadRequestException(
        `${value} must be passed as query parameter`,
      );
    }

    if (typeof value !== 'undefined' && value) {
      if (!this.orderByValues.includes(value)) {
        throw new BadRequestException('order_by must be either : ASC or DESC');
      }
      return value;
    }
    return value;
  }
}
