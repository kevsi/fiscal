import { loadDatabaseConf } from "../../../config";
import { DataSource } from "typeorm";
import { BetterSqlite3ConnectionOptions } from "typeorm/driver/better-sqlite3/BetterSqlite3ConnectionOptions";
import { log } from "../logger/logger";
import path from "path";
import { UserEntity } from "../../modules/users/user.model";
import { DepartmentEntity } from "../../modules/department/department.model";
import { CityEntity } from "../../modules/city/city.model";
import { PaymentModeEntity } from "../../modules/payment-mode/payment-mode.model";
import { PaymentNatureEntity } from "../../modules/payment-nature/payment-nature.model";
import { StationEntity } from "../../modules/station/station.model";
import { StationPaymentNaturesEntity, StationPaymentsEntity } from "../../modules/station-payments/station-payments.model";

const databaseConf = loadDatabaseConf();

// Datasource pour l'application
const appDatasource = new DataSource({
  synchronize: true,
  type: "better-sqlite3",
  database: path.join(databaseConf.dbDir, databaseConf.mainDbName),
  logging: "all",
  logger: "advanced-console",
  entities: [
    UserEntity,
    DepartmentEntity,
    CityEntity,
    PaymentModeEntity,
    PaymentNatureEntity,
    StationEntity,
    StationPaymentsEntity,
    StationPaymentNaturesEntity,
  ],
  migrations: [],
} as BetterSqlite3ConnectionOptions);

appDatasource.initialize().then(() => {
  log.info("App database initialized");
});

export default appDatasource;
