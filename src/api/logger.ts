import { Logger } from './types';

// Mock logging middleware - in a real application, this would connect to a logging service
export class ConsoleLogger implements Logger {
  info(message: string, data?: any): void {
    // In production, this would send to a logging service
    // For now, we'll use console but this can be replaced with any logging middleware
    if (process.env.NODE_ENV === 'development') {
      console.log(`[INFO] ${message}`, data || '');
    }
  }

  warn(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[WARN] ${message}`, data || '');
    }
  }

  error(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.error(`[ERROR] ${message}`, data || '');
    }
  }

  debug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, data || '');
    }
  }
}

// This is the logger instance that should be used throughout the app
// In a real application, this would be replaced with the actual logging middleware
export const logger = new ConsoleLogger();

// Utility function to safely log errors without breaking the UI
export const safeLog = (action: string, fn: () => void): void => {
  try {
    fn();
  } catch (error) {
    // Don't break the UI if logging fails
    if (process.env.NODE_ENV === 'development') {
      console.warn(`Logging failed for action: ${action}`, error);
    }
  }
};