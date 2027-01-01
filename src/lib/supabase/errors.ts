/**
 * Why a call to the shared services failed, in terms the page can act on:
 * - not-set-up: the database functions or tables are missing (supabase/schema.sql has not been run, or is out of date)
 * - session: the saved sign-in is no longer valid
 * - offline: the request never reached the server
 * - unknown: anything else
 */
export type ServiceProblem = 'not-set-up' | 'session' | 'offline' | 'unknown';

export class ServiceError extends Error {
  readonly problem: ServiceProblem;
  readonly code?: string;
  constructor(problem: ServiceProblem, message: string, code?: string) {
    super(message);
    this.name = 'ServiceError';
    this.problem = problem;
    this.code = code;
  }
}

interface ErrorLike {
  message?: unknown;
  code?: unknown;
  status?: unknown;
  name?: unknown;
}

/** Sorts an error from supabase-js (or fetch) into one of the problems above. */
export function classifyError(error: unknown, status?: number): ServiceProblem {
  if (error instanceof ServiceError) return error.problem;
  const e = (error ?? {}) as ErrorLike;
  const code = typeof e.code === 'string' ? e.code : '';
  const message = typeof e.message === 'string' ? e.message : String(error ?? '');
  const httpStatus = typeof e.status === 'number' ? e.status : status;
  // PostgREST: function or table not in the schema cache; Postgres: undefined function or table.
  if (['PGRST202', 'PGRST205', '42883', '42P01'].includes(code) || httpStatus === 404 || /could not find the (function|table)|anonymous sign-ins are disabled/i.test(message)) {
    return 'not-set-up';
  }
  if (code === 'PGRST301' || code === 'PGRST303' || httpStatus === 401 || /jwt|refresh token|invalid claim/i.test(message)) return 'session';
  if (e.name === 'TypeError' || /failed to fetch|network|load failed|fetch failed/i.test(message)) return 'offline';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  return 'unknown';
}

/** Wraps an error so the page gets both the problem and a short code for the details line. */
export function toServiceError(error: unknown, status?: number): ServiceError {
  if (error instanceof ServiceError) return error;
  const e = (error ?? {}) as ErrorLike;
  const code = typeof e.code === 'string' && e.code ? e.code : typeof status === 'number' && status ? `HTTP ${status}` : undefined;
  const message = typeof e.message === 'string' ? e.message : 'Request failed';
  return new ServiceError(classifyError(error, status), message, code);
}
