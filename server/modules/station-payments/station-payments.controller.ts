import express, { NextFunction, Request, Response } from "express";
import { checkAuth } from "../auth/auth.helper";
import multer from "multer";
import { isValidNaturePeriod, validateCreateStationPaymentPayload, validatePaymentNature } from "./station-payments.dto";
import { stationService } from "../station/station.service";
import { paymentModeService } from "../payment-mode/payment-mode.service";
import stationPaymentsService from "./station-payments.service";

export const stationPaymentsController = express.Router();

const upload = multer();
const cpUpload = upload.fields([
  { name: "payment-state", maxCount: 1 },
  { name: "payment-receipt", maxCount: 1 },
]);

stationPaymentsController.post("/", cpUpload, async (req: Request, res: Response) => {
  checkAuth(req, res);
  const payload = validateCreateStationPaymentPayload(req);
  if (!payload) {
    res.status(400).json({ message: "Tous les champs sont requis" });
    return;
  }

  // Check if station exists
  const station = await stationService.exists(payload.stationId);
  if (!station) {
    res.status(404).json({ message: "Station non trouvée" });
    return;
  }

  // Check if payment mode exists
  const paymentMode = await paymentModeService.exists(payload.paymentModeId);
  if (!paymentMode) {
    res.status(404).json({ message: "Mode de paiement non trouvé" });
    return;
  }

  // Check & validate each nature
  payload.natures.forEach((nature) => {
    const validatedNature = validatePaymentNature(nature);
    if (!validatedNature) {
      res.status(400).json({ message: "Tous les champs sont requis" });
      return;
    }

    if(!isValidNaturePeriod(validatedNature.period)) {
      res.status(400).json({ message: "Période invalide" });
      return;
    }
  });


  await stationPaymentsService.create(payload);

  res.status(200).json({ message: "Versement créé avec succès" });
});

stationPaymentsController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  const stationPayments = await stationPaymentsService.findAll();
  res.status(200).json(stationPayments);
});

stationPaymentsController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  const { id } = req.params;
  await stationPaymentsService.delete(id);
  res.status(200).json({ message: "Versement supprimé avec succès" });
});

