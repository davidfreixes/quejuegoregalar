import { NextRequest } from 'next/server';
import { authMiddleware } from './middlewares/auth';

/**
 * Renombrado de middleware.ts a proxy.ts: Next 16 marca el convenio "middleware"
 * como obsoleto y el build lo avisaba en cada compilación.
 */
export default async function proxy(req: NextRequest) {
  return authMiddleware(req);
}

export const config = {
  matcher: ['/app/:path*'],
};
