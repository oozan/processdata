import { Tag } from 'src/tags/tags.entity';
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Exclude } from 'class-transformer';

// TagLastValue entity maps column names to actual processdata_last_received_value table in the database.
@Entity('processdata_last_received_value')
export class TagLastValue {
  @PrimaryColumn()
  tag_id: string;

  @Exclude()
  @Column()
  mill_id: number;

  @Column()
  val: string;

  @Column({ type: 'timestamp' })
  ts: Date;

  @Column({ type: 'timestamp' })
  ing: Date;

  @Exclude()
  @ManyToOne(() => Tag, (tag) => tag.values)
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  constructor(partial: Partial<TagLastValue>) {
    Object.assign(this, partial);
  }
}
