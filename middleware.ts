import { NextRequest } from 'next/server';
import { authMiddleware } from './middlewares/auth';

export async function middleware(req: NextRequest) {
  return authMiddleware(req);
}

export const config = {
  // apply to /app/* paths
  matcher: ['/app/:path*'],
};
