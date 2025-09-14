import express, { Request, Response } from "express";
import { cityService } from "./city.service";
import { checkAuth } from "../../modules/auth/auth.helper";
import { toNumberValue, toStringValue } from "../../common/helpers/formatter.helper";

export const cityController = express.Router();

cityController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const cities = await cityService.findAll();
    res.status(200).json(cities);
  } catch (error) {
    console.error("Erreur lors de la récupération des villes:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

cityController.get("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const city = await cityService.findOne(id);
    if (!city) {
      res.status(404).json({ message: "Ville non trouvée" });
      return;
    }
    res.status(200).json(city);
  } catch (error) {
    console.error("Erreur lors de la récupération de la ville:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

cityController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const { name, departmentId } = req.body;
    if (!name || !departmentId) {
      res.status(400).json({ message: "Nom et ID du département requis" });
      return;
    }
    await cityService.create({ name: toStringValue(name), departmentId: toNumberValue(departmentId) });
    res.status(201).json({ message: "Ville créée" });
  } catch (error) {
    console.error("Erreur lors de la création de la ville:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

cityController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const { name, departmentId } = req.body;
    if (!name && !departmentId) {
      res.status(400).json({ message: "Au moins un des champs (nom, ID du département) est requis" });
      return;
    }
    const city = await cityService.findOne(id);
    if (!city) {
      res.status(404).json({ message: "Ville non trouvée" });
      return;
    }
    await cityService.update(id, { name: toStringValue(name), departmentId: toNumberValue(departmentId) });
    res.status(200).json({ message: "Ville mise à jour" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la ville:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

cityController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const city = await cityService.findOne(id);
    if (!city) {
      res.status(404).json({ message: "Ville non trouvée" });
      return;
    }
    await cityService.delete(id);
    res.status(200).json({ message: "Ville supprimée" });
  } catch (error) {
    console.error("Erreur lors de la suppression de la ville:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});