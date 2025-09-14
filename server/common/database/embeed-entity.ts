import { Column } from "typeorm";

export class Lifecycle {
  @Column("timestamp", {
    nullable: true,
    name: "created_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt!: Date;

  @Column("timestamp", {
    nullable: true,
    name: "last_update_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  lastUpdateAt!: Date;
}
