import { Request, Response, NextFunction } from 'express';

function sanitizeValue(value: any): any {
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    // Prevent NoSQL injection ($ operator stripping)
    let clean = value.replace(/\$/g, '');
    // Basic XSS character escaping
    clean = clean.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return clean;
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (typeof value === 'object') {
    const sanitizedObj: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      // Strip NoSQL operators from keys
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      sanitizedObj[key] = sanitizeValue(value[key]);
    }
    return sanitizedObj;
  }

  return value;
}

export const sanitizePayload = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  next();
};
