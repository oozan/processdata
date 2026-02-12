import { BadRequestException } from '@nestjs/common';
import { TimespanType } from './timespantype.enum';

/**
 * Class helps to validate Date parameters and initialize from, until parameters.
 *
 * Here ts_from, ts_until are measurement dates, and ing_from, ing_until are ingestion dates
 */
export class TimespanValidator {
  private dateFrom: string;
  private dateUntil: string;
  private timespanType: string;
  constructor(
    public ts_from: string,
    public ts_until: string,
    public ing_from: string,
    public ing_until: string,
  ) {}

  validateAndInitialize() {
    if ((this.ts_from && !this.ts_until) || (!this.ts_from && this.ts_until)) {
      throw new BadRequestException('Both from and until values must be given');
    }
    if (
      (this.ing_from && !this.ing_until) ||
      (!this.ing_from && this.ing_until)
    ) {
      throw new BadRequestException('Both from and until values must be given');
    }

    //If both measurement and ingestion date ranges are given, by default we consider measurement dates i.e, ts_from and ts_until
    if (this.ts_from && this.ts_until) {
      this.initializeValuesIfValid(
        this.ts_from,
        this.ts_until,
        TimespanType.MEASUREMENT,
      );
    } else if (this.ing_from && this.ing_until) {
      this.initializeValuesIfValid(
        this.ing_from,
        this.ing_until,
        TimespanType.INGESTION,
      );
    }
    return [this.dateFrom, this.dateUntil, this.timespanType];
  }

  initializeValuesIfValid(
    startDate: string,
    endDate: string,
    tsType: TimespanType,
  ) {
    if (!this.isValidDateOrder(startDate, endDate)) {
      throw new BadRequestException(
        'Date values must be given in correct order',
      );
    }
    this.dateFrom = startDate;
    this.dateUntil = endDate;
    this.timespanType = tsType.toString();
  }

  isValidDateOrder(loc_from: string, loc_until: string) {
    const fromDate = new Date(loc_from);
    const untilDate = new Date(loc_until);
    return fromDate.getTime() <= untilDate.getTime();
  }
}
