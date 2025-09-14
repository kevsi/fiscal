import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("departments")
export class DepartmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({type: "varchar", length: 50, name: "name"})
  name: string;

  @Column("datetime", {
    nullable: true,
    name: "created_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt!: Date;

  @Column("datetime", {
    nullable: true,
    name: "last_update_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  lastUpdateAt!: Date;
}   