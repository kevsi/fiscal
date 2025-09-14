import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("media")
export class MediaEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 50 })
  publicUid!: string;

  @Column({ type: "varchar", length: 100 })
  originalName!: string;

  @Column({ type: "varchar", length: 20 })
  mediaType!: string;

  @Column({ type: "varchar", length: 10 })
  extension!: string;

  @Column({ type: "int" })
  size!: number;

  @Column({ type: "blob" })
  binary!: Buffer;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  createdAt!: Date;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
  lastUpdateAt!: Date;
}
