/**
 * Error logging middleware and utilities
 */

export function logError(error: any, context?: string): void {
  const timestamp = new Date().toISOString();
  const contextStr = context ? `[${context}]` : '';

  console.error(`❌ ${timestamp} ${contextStr}`, error);

  // In production, you might want to send errors to a logging service
  // like Sentry, LogRocket, etc.
  if (process.env.NODE_ENV === 'production') {
    // TODO: Send to error tracking service
  }
}

export function logWarning(message: string, context?: string): void {
  const timestamp = new Date().toISOString();
  const contextStr = context ? `[${context}]` : '';

  console.warn(`⚠️ ${timestamp} ${contextStr}`, message);
}

export function logInfo(message: string, context?: string): void {
  const timestamp = new Date().toISOString();
  const contextStr = context ? `[${context}]` : '';

  console.log(`ℹ️ ${timestamp} ${contextStr}`, message);
}

