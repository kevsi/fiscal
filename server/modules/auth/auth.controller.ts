import express, { NextFunction, Request, Response } from "express";
import { authService, AuthService } from "./auth.service";
import { checkAuth } from "./auth.helper";

export const authController = express.Router();

authController.post("/login", async (req: Request, res: any) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe requis" });
    }

    const user = await authService.login(email, password);

    if (!user) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect" });
    }

    req.session.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };

    req.session.isAuthenticated = true;

    return res.status(200).json({
      message: "Connexion réussie",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la connexion:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

authController.post("/logout", (req, res) => {
  checkAuth(req, res);

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Erreur lors de la déconnexion" });
    }

    res.clearCookie("fiscal-sync.sid");
    return res.status(200).json({ message: "Déconnexion réussie" });
  });
});

authController.get("/status", (req, res: any) => {
  if (req.session.isAuthenticated && req.session.user) {
    return res.status(200).json({
      isAuthenticated: true,
      user: req.session.user,
    });
  }

  return res.status(200).json({
    isAuthenticated: false,
  });
});

authController.get("/check-super-admin", async (req, res: any) => {
  const hasSuperAdmin = await authService.hasSuperAdmin();
  res.status(200).json({ hasSuperAdmin });
});

// Route pour créer un super admin (uniquement si aucun n'existe)
authController.post("/setup", async (req, res: any) => {
  try {
    const hasSuperAdmin = await authService.hasSuperAdmin();

    if (hasSuperAdmin) {
      return res.status(400).json({ message: "Un super admin existe déjà" });
    }

    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "Tous les champs sont requis" });
    }

    await authService.createSuperAdmin({
      firstName,
      lastName,
      email,
      password,
    });

    return res.status(201).json({ message: "Super admin créé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la création du super admin:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});
