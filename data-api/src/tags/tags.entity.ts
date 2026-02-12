import { Exclude } from 'class-transformer';
import { TagValue } from 'src/tagvalues/tagvalues.entity';
import { Entity, Column, PrimaryColumn, OneToMany, JoinColumn } from 'typeorm';

// Tag entity maps column names to actual tags table in the database.
@Entity('tags')
export class Tag {
  @PrimaryColumn()
  tag_id: string;
  mill_id: number;

  @Column()
  source: string;

  @Column()
  desc_local: string;

  @Exclude()
  @Column()
  aggr_weekly: boolean;

  @Exclude()
  @Column()
  aggr_daily: boolean;

  @Exclude()
  @OneToMany(() => TagValue, (tagValue) => tagValue.tag)
  @JoinColumn({ name: 'tag_id' })
  values: TagValue[];

  constructor(partial: Partial<Tag>) {
    Object.assign(this, partial);
  }
}
