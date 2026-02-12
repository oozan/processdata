import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { DateTimeFormatter } from '@js-joda/core';
import { DateUtils } from 'src/utils/date.utils';

@Injectable()
export class ParseDatePipe implements PipeTransform {
  dateTimeFormats = ['yyyy-MM-dd HH:mm:ss', 'yyyy-MM-dd HH-mm-ss'];
  transform(value: string, metadata: ArgumentMetadata) {
    if (metadata.type !== 'query') {
      throw new BadRequestException(
        `${value} must be passed as query parameter`,
      );
    }

    if (typeof value !== 'undefined' && value) {
      const dateTime = this.validateDateTimeFormat(value);

      if (dateTime == null) {
        throw new BadRequestException(
          `${value} must be in following formats:  ${this.dateTimeFormats.join(
            ',',
          )}`,
        );
      }
      return this.updateDateTimeStringAndStripSeconds(dateTime);
    }

    return value;
  }

  private validateDateTimeFormat(dateTime: string) {
    for (const format of this.dateTimeFormats) {
      try {
        const dtf = DateTimeFormatter.ofPattern(format);
        // Parsing the date
        dtf.parse(dateTime);

        return dateTime;
      } catch (e: any) {}
    }
    return null;
  }

  /*
   * Method replaces hypen's from time and replaces with colon and then strip seconds
   * Example:
   *  Given input is in format: 'yyyy-MM-dd HH:mm:ss', 'yyyy-MM-dd HH-mm-ss'
   *  returns in format: yyyy-MM-dd HH:MM
   */
  private updateDateTimeStringAndStripSeconds(dateTime: string) {
    // Split dateTime to date and time strings
    const dateTimeArray = dateTime.split(' ');
    // Replaces all hypen's to colon in time string. Example: HH-mm-ss to HH:mm:ss
    const updatedTime = dateTimeArray[1].replace(/-/g, ':');

    const updatedDateTime = dateTimeArray[0] + ' ' + updatedTime;
    return DateUtils.stripSeconds(updatedDateTime);
  }
}
