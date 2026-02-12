import { Exclude, Expose, Type } from 'class-transformer';

export class ValueDTO {
  @Exclude()
  public tag_id: string;

  @Type(() => Date)
  public ts: Date;

  @Type(() => Date)
  public ing: Date;

  @Expose()
  @Type(() => String)
  public val: string;
}
