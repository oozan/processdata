import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ParseBodyJsonArrayPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    this.isValidMetadataType(metadata);

    this.isValidJsonArray(value);

    return value;
  }

  isValidMetadataType(metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') {
      this.throwBadRequestExpection('Payload must be sent in body');
    }
  }

  isValidJsonArray(values: any) {
    if (!values || !values.length || values.length == 0) {
      this.throwBadRequestExpection(
        'Body of the request should contain array of JSON objects',
      );
    }
  }

  throwBadRequestExpection(errorMessage: string) {
    throw new BadRequestException(errorMessage);
  }
}
