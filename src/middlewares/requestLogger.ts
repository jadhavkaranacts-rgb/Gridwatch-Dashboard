import { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  console.log('\n🚀 API START =======================');
  console.log(`API: ${req.method} ${req.originalUrl}`);
  console.log('BODY:', JSON.stringify(req.body, null, 2));

  // capture response end
  res.on('finish', () => {
    const duration = Date.now() - start;

    console.log(`⏱️ TOTAL TIME: ${duration}ms`);
    console.log(`📤 STATUS: ${res.statusCode}`);
    console.log('====================================\n');
  });

  next();
};