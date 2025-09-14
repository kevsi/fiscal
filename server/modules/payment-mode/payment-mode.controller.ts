import express, { Request, Response } from "express";
import { paymentModeService } from "./payment-mode.service";
import { checkAuth } from "../../modules/auth/auth.helper";
import { toNumberValue } from "../../common/helpers/formatter.helper";

export const paymentModeController = express.Router();

paymentModeController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const paymentModes = await paymentModeService.findAll();
    res.status(200).json(paymentModes);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des modes de versement:",
      error
    );
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentModeController.get("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const paymentMode = await paymentModeService.findOne(id);
    if (!paymentMode) {
      res.status(404).json({ message: "Mode de versement non trouvé" });
      return;
    }
    res.status(200).json(paymentMode);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du mode de versement:",
      error
    );
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentModeController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const { name, description } = req.body;
    if (!name) {
      res.status(400).json({ message: "Nom requis" });
      return;
    }
    await paymentModeService.create({ name, description });
    res.status(201).json({ message: "Mode de versement créé" });
  } catch (error) {
    console.error("Erreur lors de la création du mode de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentModeController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const { name, description } = req.body;
    if (!name && !description) {
      res
        .status(400)
        .json({
          message: "Au moins un des champs (nom, description) est requis",
        });
      return;
    }
    const paymentMode = await paymentModeService.findOne(id);
    if (!paymentMode) {
      res.status(404).json({ message: "Mode de versement non trouvé" });
      return;
    }
    await paymentModeService.update(id, { name, description });
    res.status(200).json({ message: "Mode de versement mis à jour" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du mode de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentModeController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const paymentMode = await paymentModeService.findOne(id);
    if (!paymentMode) {
      res.status(404).json({ message: "Mode de versement non trouvé" });
      return;
    }
    await paymentModeService.delete(id);
    res.status(200).json({ message: "Mode de versement supprimé" });
  } catch (error) {
    console.error("Erreur lors de la suppression du mode de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
