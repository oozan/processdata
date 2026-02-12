import { Exclude } from 'class-transformer';
import { Entity, Column, PrimaryColumn } from 'typeorm';

// Mill entity maps column names to actual mills table in the database.
@Entity('mills')
export class Mill {
  @PrimaryColumn()
  mill_id: string;

  @Column()
  name: string;

  @Column()
  division: string;

  @Column()
  data_scope: string;

  @Column()
  data_retention: string;

  @Exclude()
  @Column()
  created: Date;

  constructor(partial: Partial<Mill>) {
    Object.assign(this, partial);
  }
}
