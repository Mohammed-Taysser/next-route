import type { Request, Response } from 'express';

import { buildHealthPayload, buildReadyPayload } from './system.service';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json(buildHealthPayload());
}

export function getReady(_req: Request, res: Response): void {
  res.status(200).json(buildReadyPayload());
}
