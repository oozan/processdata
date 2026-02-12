import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class MillDTO {
  @Expose()
  public mill_id: string;
  @Expose()
  public name: string;
  @Expose()
  public division: string;

  constructor(millId: string, name: string, division: string) {
    this.mill_id = millId;
    this.name = name;
    this.division = division;
  }
}
