import { DateTimeFormatter, LocalDateTime } from '@js-joda/core';

export class DateUtils {
  static convertDateToLocalDateFormat(date: Date) {
    const formatter = DateTimeFormatter.ofPattern('dd/MM/yyyy, HH:mm:ss');
    if (!date) {
      return '';
    }

    const localDate =
      LocalDateTime.parse(
        date.toLocaleString('en-gb', { hour12: false }),
        formatter,
      ).toString() + 'Z';
    return localDate;
  }

  static stripSeconds(dateTimeStr: string) {
    const dateTime = new Date(dateTimeStr);
    dateTime.setSeconds(0, 0);

    const localDateTimeStr = this.convertDateToLocalDateFormat(dateTime);
    return localDateTimeStr.replace('T', ' ').replace('Z', '');
  }
}
