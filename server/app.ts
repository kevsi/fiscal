import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import session from "express-session";
import { makeErrorHandler } from "./middleware/error.middleware";
import { sessionConfig } from "./common/session/session.config";
import { authController } from "./modules/auth/auth.controller";
import { userController } from "./modules/users/user.controller";
import { departmentController } from "./modules/department/department.controller";
import { cityController } from "./modules/city/city.controller";
import { paymentModeController } from "./modules/payment-mode/payment-mode.controller";
import { paymentNatureController } from "./modules/payment-nature/payment-nature.controller";
import { stationController } from "./modules/station/station.controller";
import { stationPaymentsController } from "./modules/station-payments/station-payments.controller";
import boardController from "./modules/board/board.controller";
import { restitutionsController } from "./modules/restitutions/restitutions.controller";

export const app = (logger: any): Application => {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(makeErrorHandler(logger));
  app.use(cors({ 
    origin: true, // Accepte toutes les origines en mode développement
    credentials: true // Permet l'envoi de cookies entre origines différentes
  }));

  // Setup session
  app.use(session(sessionConfig));

  // Routes
  app.use("/auth", authController);
  app.use("/users", userController);
  app.use("/departments", departmentController);
  app.use("/cities", cityController);
  app.use("/payment-modes", paymentModeController);
  app.use("/payment-natures", paymentNatureController);
  app.use("/stations", stationController);
  app.use("/payments", stationPaymentsController);
  app.use("/board", boardController);
  app.use("/restitutions", restitutionsController);

  return app;
};
