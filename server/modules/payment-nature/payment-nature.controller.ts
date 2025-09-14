import express, { Request, Response } from "express";
import { paymentNatureService } from "./payment-nature.service";
import { checkAuth } from "../../modules/auth/auth.helper";
import { toNumberValue } from "../../common/helpers/formatter.helper";

export const paymentNatureController = express.Router();

paymentNatureController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const paymentNatures = await paymentNatureService.findAll();
    res.status(200).json(paymentNatures);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des natures de versement:",
      error
    );
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentNatureController.get("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const paymentNature = await paymentNatureService.findOne(id);
    if (!paymentNature) {
      res.status(404).json({ message: "Nature de versement non trouvée" });
      return;
    }
    res.status(200).json(paymentNature);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de la nature de versement:",
      error
    );
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentNatureController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const { code, accountNumber, name, description } = req.body;
    if (!code || !name || !accountNumber) {
      res.status(400).json({ message: "Code, nom et numéro de compte requis" });
      return;
    }
    await paymentNatureService.create({ code, accountNumber, name, description });
    res.status(201).json({ message: "Nature de versement créée" });
  } catch (error) {
    console.error("Erreur lors de la création de la nature de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentNatureController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const { code, accountNumber, name, description } = req.body;
    if (!code && !name && !description && !accountNumber) {
      res
        .status(400)
        .json({
          message: "Au moins un des champs (code, nom, description, compte) est requis",
        });
      return;
    }
    const paymentNature = await paymentNatureService.findOne(id);
    if (!paymentNature) {
      res.status(404).json({ message: "Nature de versement non trouvée" });
      return;
    }
    await paymentNatureService.update(id, { 
      code: code || paymentNature.code, 
      name: name || paymentNature.name, 
      description: description || paymentNature.description,
      accountNumber: accountNumber || paymentNature.accountNumber
    });
    res.status(200).json({ message: "Nature de versement mise à jour" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la nature de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

paymentNatureController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const paymentNature = await paymentNatureService.findOne(id);
    if (!paymentNature) {
      res.status(404).json({ message: "Nature de versement non trouvée" });
      return;
    }
    await paymentNatureService.delete(id);
    res.status(200).json({ message: "Nature de versement supprimée" });
  } catch (error) {
    console.error("Erreur lors de la suppression de la nature de versement:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
