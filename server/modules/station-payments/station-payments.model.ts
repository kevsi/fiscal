import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymentNaturePeriod } from "./station-payments.service";
import { PaymentNatureEntity } from "../payment-nature/payment-nature.model";
import { StationEntity } from "../station/station.model";
import { PaymentModeEntity } from "../payment-mode/payment-mode.model";

@Entity("station_payments")
export class StationPaymentsEntity {
  @PrimaryColumn("varchar", {
    length: 10,
    nullable: false,
  })
  id: string;

  @Column({ type: "int", name: "station_id" })
  stationId: number;

  @Column({ type: "int", name: "payment_mode_id" })
  paymentModeId: number;

  @Column({ type: "datetime", name: "date" })
  date: Date;

  @Column({ type: "varchar", name: "state_media_uid" })
  stateMediaUid: string;

  @Column({ type: "varchar", name: "receipt_media_uid" })
  receiptMediaUid: string;

  @Column({
    type: "datetime",
    name: "created_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;

  @Column({
    type: "datetime",
    name: "last_update_at",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  lastUpdateAt: Date;

  @ManyToOne(() => StationEntity)
  @JoinColumn({ name: "station_id" })
  station: StationEntity;

  @ManyToOne(() => PaymentModeEntity)
  @JoinColumn({ name: "payment_mode_id" })
  paymentMode: PaymentModeEntity;
}

@Entity("station_payment_natures")
export class StationPaymentNaturesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", name: "station_payment_id" })
  stationPaymentId: string;

  @Column({ type: "int", name: "payment_nature_id" })
  paymentNatureId: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number;

  @Column({ type: "varchar" })
  period: PaymentNaturePeriod;

  @ManyToOne(() => StationPaymentsEntity)
  @JoinColumn({ name: "station_payment_id" })
  stationPayment: StationPaymentsEntity;

  @ManyToOne(() => PaymentNatureEntity)
  @JoinColumn({ name: "payment_nature_id" })
  paymentNature: PaymentNatureEntity;
}
