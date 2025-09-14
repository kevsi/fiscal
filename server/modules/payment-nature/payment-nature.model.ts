import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("payment_natures")
export class PaymentNatureEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, name: "code" })
  code: string;

  @Column({ type: "varchar", length: 20, name: "account_number", })
  accountNumber: string;

  @Column({ type: "varchar", length: 100, name: "name" })
  name: string;

  @Column({ type: "varchar", length: 255, name: "description", nullable: true })
  description: string;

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