import express, { NextFunction, Request, Response } from "express";
import { userService } from "./user.service";
import { validateCreateUserPayload } from "./user.dto";
import { validateUpdateUserPayload } from "./user.dto";
import { toNumberValue } from "../../common/helpers/formatter.helper";
import { checkAuth } from "../../modules/auth/auth.helper";

export const userController = express.Router();

userController.get("/", async (req: Request, res: Response) => {
  checkAuth(req, res);
  const users = await userService.findAll();
  res.status(200).json(users);
});

userController.post("/", async (req: Request, res: Response) => {
  checkAuth(req, res);

  const payload = validateCreateUserPayload(req);
  if (!payload) {
    res.status(400).json({ message: "Tous les champs sont requis" });
    return;
  }

  await userService.create(payload);

  res.status(200).json({ message: "Utilisateur créé avec succès" });
});

userController.put("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  const payload = validateUpdateUserPayload(req);
  if (!payload) {
    res.status(400).json({ message: "Tous les champs sont requis" });
    return;
  }

  const id = toNumberValue(req.params.id);

  await userService.update(id, payload);

  if (payload.password) {
    await userService.updatePassword(id, payload.password);
  }

  res.status(200).json({ message: "Utilisateur modifié avec succès" });
});

userController.delete("/:id", async (req: Request, res: Response) => {
  checkAuth(req, res);
  const id = toNumberValue(req.params.id);
  await userService.delete(id);
  res.status(200).json({ message: "Utilisateur supprimé avec succès" });
});
