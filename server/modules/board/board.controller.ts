import express, { NextFunction, Request, Response } from "express";
import boardService from "./board.service";
import { checkAuth } from "../auth/auth.helper";

export const boardController = express.Router();

boardController.get(
  "/stats",
  async (req: Request, res: Response, next: NextFunction) => {
    checkAuth(req, res);
    try {
      const stats = await boardService.getStats();
      res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  }
);

export default boardController;
