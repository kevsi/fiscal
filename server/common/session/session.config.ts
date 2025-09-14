import { MemoryStore } from 'express-session';

// Configuration de la session avec un store en mémoire
export const sessionConfig = {
  store: new MemoryStore(),
  secret: 'WfKdbKQtfCVmnRaACWSo7Pi9YSxzuxgoDPLPtr5Q6MXmLCo0kV',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24h
  },
  name: 'fiscal-sync.sid'
};

// Types pour étendre la session Express
declare module 'express-session' {
  interface SessionData {
    user: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
    };
    isAuthenticated: boolean;
  }
}
