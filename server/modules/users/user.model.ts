import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("users")
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({type: "varchar", length: 50, name: "first_name"})
  firstName: string;

  @Column({type: "varchar", length: 50, name: "last_name"})
  lastName: string;

  @Column({type: "varchar", length: 100, unique: true})
  email: string;

  @Column({type: "varchar", length: 1000})
  password: string;

  @Column({type: "varchar", length: 50})
  role: "super-admin" | "admin" | "user";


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