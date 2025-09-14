import express, { Request, Response } from "express";
import { stationService } from "./station.service";
import { checkAuth } from "../../modules/auth/auth.helper";
import { toNumberValue } from "../../common/helpers/formatter.helper";

export const stationController = express.Router();

stationController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const stations = await stationService.findAll();
    res.status(200).json(stations);
  } catch (error) {
    console.error("Erreur lors de la récupération des postes:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

stationController.get("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const station = await stationService.findOne(id);
    if (!station) {
      res.status(404).json({ message: "Poste non trouvé" });
      return;
    }
    res.status(200).json(station);
  } catch (error) {
    console.error("Erreur lors de la récupération du poste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

stationController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const { code, name, cityId, email, phone, description, address } = req.body;
    
    if (!code || !name || !cityId) {
      res.status(400).json({ message: "Code, nom et ID de la ville sont requis" });
      return;
    }
    
    await stationService.create({
      code,
      name,
      cityId: toNumberValue(cityId),
      email,
      phone,
      description,
      address,
    });
    
    res.status(201).json({ message: "Poste créé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la création du poste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

stationController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const { code, name, cityId, email, phone, description, address } = req.body;
    
    if (!code && !name && !cityId && !email && !phone && !description && !address) {
      res.status(400).json({
        message: "Au moins un des champs (code, nom, ID de la ville, email, téléphone, description, adresse) est requis",
      });
      return;
    }
    
    const station = await stationService.findOne(id);
    if (!station) {
      res.status(404).json({ message: "Poste non trouvé" });
      return;
    }
    
    await stationService.update(id, {
      code,
      name,
      cityId: cityId ? toNumberValue(cityId) : undefined,
      email,
      phone,
      description,
      address,
    });
    
    res.status(200).json({ message: "Poste mis à jour avec succès" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du poste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

stationController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    
    const station = await stationService.findOne(id);
    if (!station) {
      res.status(404).json({ message: "Poste non trouvé" });
      return;
    }
    
    await stationService.delete(id);
    res.status(200).json({ message: "Poste supprimé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la suppression du poste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

stationController.get("/cities-by-department/:departmentId", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const departmentId = toNumberValue(req.params.departmentId);
    const cities = await stationService.findCitiesByDepartment(departmentId);
    res.status(200).json(cities);
  } catch (error) {
    console.error("Erreur lors de la récupération des villes par département:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
