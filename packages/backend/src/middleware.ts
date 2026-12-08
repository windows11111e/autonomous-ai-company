import { Request, Response, NextFunction } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

export function requireRole(allowed: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.headers['x-user-role'] as string;
    if (!role || !allowed.includes(role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}