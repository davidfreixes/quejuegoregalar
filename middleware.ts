import { NextRequest } from 'next/server';
import { authMiddleware } from './middlewares/auth';

export default async function middleware(req: NextRequest) {
  return authMiddleware(req);
}

export const config = {
  matcher: ['/app/:path*'],
};
