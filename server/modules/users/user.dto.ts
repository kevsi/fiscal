import { toStringOrUndefValue, toStringValue } from "../../common/helpers/formatter.helper";
import { Request } from "express";

export function validateCreateUserPayload(req: Request):
  | {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      role: "super-admin" | "admin" | "user";
    }
  | false {
  if (
    !req.body.firstName ||
    !req.body.lastName ||
    !req.body.email ||
    !req.body.password ||
    !req.body.role
  ) {
    return false;
  }

  return {
    firstName: toStringValue(req.body.firstName),
    lastName: toStringValue(req.body.lastName),
    email: toStringValue(req.body.email),
    password: toStringValue(req.body.password),
    role: toStringValue<"super-admin" | "admin" | "user">(req.body.role),
  };
}

export function validateUpdateUserPayload(req: Request):
  | {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
      role?: "super-admin" | "admin" | "user";
    }
  | false {
  if (
    !req.body.firstName &&
    !req.body.lastName &&
    !req.body.email &&
    !req.body.password &&
    !req.body.role
  ) {
    return false;
  }

  return {
    firstName: toStringOrUndefValue(req.body.firstName),
    lastName: toStringOrUndefValue(req.body.lastName),
    email: toStringOrUndefValue(req.body.email),
    password: toStringOrUndefValue(req.body.password),
    role: toStringOrUndefValue<"super-admin" | "admin" | "user">(req.body.role),
  };
}
