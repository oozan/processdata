import { Entity, Column, PrimaryColumn } from 'typeorm';

// TagMetadata entity maps column names to actual metadata table in the database.
@Entity('metadata')
export class TagMetadata {
  @PrimaryColumn()
  tag_id: string;
  mill_id: number;

  @Column()
  key: string;

  @Column()
  value: string;

  @Column()
  valid_from: Date;
}
