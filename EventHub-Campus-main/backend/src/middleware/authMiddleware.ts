import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import * as fs from 'fs';

// Extend the Express Request type to include the user payload
interface AuthRequest extends Request {
  user?: { id: string; name: string; role: string };
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string; name: string; role: string };
    req.user = decoded; // Attach user payload to the request object

    // DEBUG LOG
    fs.appendFileSync('debug.log', `[AuthMiddleware] Decoded: ${JSON.stringify(decoded)}\n`);

    next();
  } catch (error) {
    fs.appendFileSync('debug.log', `[AuthMiddleware] Token Verify Error: ${error}\n`);
    res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
};