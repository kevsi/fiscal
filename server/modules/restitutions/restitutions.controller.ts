import express, { NextFunction, Request, Response } from "express";
import { checkAuth } from "../auth/auth.helper";
import restitutionsService from "./restitutions.service";
import {
  toNumberOrUndefValue,
  toNumberValue,
} from "../../common/helpers/formatter.helper";

export const restitutionsController = express.Router();

restitutionsController.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    checkAuth(req, res);
    try {


      const rawNatureIds = req.query.natureIds as string | undefined;
      const rawModeIds = req.query.modeIds as string | undefined;

      const natureIds = rawNatureIds
        ? rawNatureIds.split(",").map((id) => toNumberValue(id))
        : undefined;

      const modeIds = rawModeIds
        ? rawModeIds.split(",").map((id) => toNumberValue(id))
        : undefined;

      const restitutions = await restitutionsService.load({
        postId: toNumberOrUndefValue(req.query.postId),
        startDate: new Date(req.query.startDate as string),
        endDate: new Date(req.query.endDate as string),
        natureIds,
        modeIds,
      });
      res.status(200).json(restitutions);
    } catch (error) {
      next(error);
    }
  }
);
