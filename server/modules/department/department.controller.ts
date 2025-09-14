import express, { Request, Response } from "express";
import { departmentService } from "./department.service";
import { checkAuth } from "../../modules/auth/auth.helper";
import { toNumberValue } from "../../common/helpers/formatter.helper";

export const departmentController = express.Router();   

departmentController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const departments = await departmentService.findAll();
    res.status(200).json(departments);
  } catch (error) {
    console.error("Erreur lors de la récupération des départements:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

departmentController.get("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = toNumberValue(req.params.id);
    const department = await departmentService.findOne(id);
    if (!department) {
      res.status(404).json({ message: "Département non trouvé" });
      return;
    }
    res.status(200).json(department);
  } catch (error) {
    console.error("Erreur lors de la récupération du département:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

departmentController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ message: "Nom requis" });
      return;
    }
    await departmentService.create({ name });
    res.status(201).json({ message: "Département créé" });
  } catch (error) {
    console.error("Erreur lors de la création du département:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

departmentController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = Number(req.params.id);
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ message: "Nom requis" });
      return;
    }
    const department = await departmentService.findOne(id);
    if (!department) {
      res.status(404).json({ message: "Département non trouvé" });
      return;
    }
    await departmentService.update(id, { name });
    res.status(200).json({ message: "Département mis à jour" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du département:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

departmentController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  try {
    const id = Number(req.params.id);
    const department = await departmentService.findOne(id);
    if (!department) {
      res.status(404).json({ message: "Département non trouvé" });
      return;
    }
    await departmentService.delete(id);
    res.status(200).json({ message: "Département supprimé" });
  } catch (error) {
    console.error("Erreur lors de la suppression du département:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});
