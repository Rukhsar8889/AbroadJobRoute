import "server-only";

export type LogContext = Record<string, string | number | boolean | undefined>;

export const logger = {
  info(event: string, context: LogContext = {}) { console.info(JSON.stringify({ level: "info", event, ...context, timestamp: new Date().toISOString() })); },
  warn(event: string, context: LogContext = {}) { console.warn(JSON.stringify({ level: "warn", event, ...context, timestamp: new Date().toISOString() })); },
  error(event: string, context: LogContext = {}) { console.error(JSON.stringify({ level: "error", event, ...context, timestamp: new Date().toISOString() })); },
};
