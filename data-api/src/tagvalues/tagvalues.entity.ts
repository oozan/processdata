import { Tag } from 'src/tags/tags.entity';
import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  ViewColumn,
  ViewEntity,
} from 'typeorm';
import { Exclude } from 'class-transformer';

// TagValue entity maps column names to actual processdata table in the database.
@Entity('processdata')
export class TagValue {
  @PrimaryColumn()
  tag_id: string;
  @PrimaryColumn({ type: 'timestamp' })
  ts: Date;

  @Exclude()
  @Column()
  mill_id: number;

  @Column({ type: 'timestamp' })
  ing: Date;

  @Column()
  val: string;

  @Exclude()
  @ManyToOne(() => Tag, (tag) => tag.values)
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  constructor(partial: Partial<TagValue>) {
    Object.assign(this, partial);
  }
}

@Entity('processdata_aggr_weekly')
export class AggrWeekly {
  @PrimaryColumn()
  tag_id: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @Exclude()
  @Column()
  mill_id: number;

  @Column()
  avg: number;

  @Column()
  min: number;

  @Column()
  max: number;
  /*
  @Exclude()
  @ManyToOne(() => Tag, (tag) => tag.values)
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  constructor(partial: Partial<TagValue>) {
    Object.assign(this, partial);
  }
*/
}

@Entity('processdata_aggr_daily')
export class AggrDaily {
  @PrimaryColumn()
  tag_id: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @Exclude()
  @Column()
  mill_id: number;

  @Column()
  avg: number;

  @Column()
  min: number;

  @Column()
  max: number;
  /*
  @Exclude()
  @ManyToOne(() => Tag, (tag) => tag.values)
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  constructor(partial: Partial<TagValue>) {
    Object.assign(this, partial);
  }
*/
}

// This view has nothing to do with the actual implementations of the actual database query
// It is just a matter of fact that we may use this view for the future references if it's needed.
// We have this as an extension of an example only.
@ViewEntity({
  expression: `
  SELECT
  time_bucket_gapfill('5 min', ts) as minunte,
  tag_id,
  locf(AVG(CAST(val AS NUMERIC(12,4)))) AS data_value
FROM processdata
  `,
})
export class LastStoredVal {
  @ViewColumn()
  ts: Date;

  @ViewColumn()
  tag_id: string;

  @ViewColumn()
  val: string;
}
