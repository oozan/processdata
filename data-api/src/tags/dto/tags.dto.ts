import { Exclude, Expose } from 'class-transformer';
@Exclude()
export class TagDTO {
  @Expose()
  public tag_id: string;
  @Expose()
  public source: string;
  @Expose()
  public description: string;
}
