import { Exclude, Expose, Transform } from 'class-transformer';
import { DateUtils } from 'src/utils/date.utils';

@Exclude()
export class TagMetadataDTO {
  @Expose()
  public key: string;

  @Expose()
  public value: string;

  @Expose()
  @Transform((value) => DateUtils.convertDateToLocalDateFormat(value.value))
  public valid_from: Date;
}
