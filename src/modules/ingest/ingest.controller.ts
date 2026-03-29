import { Request, Response } from 'express';
import { ingestService } from './ingest.service';

export const ingestController = async (req: Request, res: Response) => {
  try {
    console.log('Ingest API HIT');

    const { readings } = req.body;

    if (!readings || !Array.isArray(readings)) {
      return res.status(400).json({ error: 'Invalid readings payload' });
    }

    await ingestService(readings);

    return res.status(200).json({ success: true });

  } catch (err) {
    console.error('Ingest error:', err);
    return res.status(500).json({ error: 'Ingestion failed' });
  }
};