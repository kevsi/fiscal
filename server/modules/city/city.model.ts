import { Entity, PrimaryGeneratedColumn, Column, JoinColumn } from "typeorm";
import { DepartmentEntity } from "../department/department.model";
import { ManyToOne } from "typeorm";

@Entity("cities")
export class CityEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, name: "name" })
  name: string;

  @Column({ type: "int", name: "department_id" })
  departmentId: number;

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

  @ManyToOne(() => DepartmentEntity)
  @JoinColumn({ name: "department_id" })
  department: DepartmentEntity;
}
