import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { CityEntity } from "../city/city.model";

@Entity("stations")
export class StationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, name: "code" })
  code: string;

  @Column({ type: "varchar", length: 150, name: "name" })
  name: string;

  @Column({ type: "int", name: "city_id" })
  cityId: number;

  @Column({ type: "varchar", length: 150, name: "email", nullable: true })
  email?: string;

  @Column({ type: "varchar", length: 150, name: "phone", nullable: true })
  phone?: string;

  @Column({ type: "varchar", length: 255, name: "description", nullable: true })
  description?: string;

  @Column({ type: "varchar", length: 255, name: "address", nullable: true })
  address?: string;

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

  @ManyToOne(() => CityEntity)
  @JoinColumn({ name: "city_id" })
  city: CityEntity;
}
