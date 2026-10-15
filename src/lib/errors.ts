export class AppError extends Error {
  constructor(public code: string, message: string, public status = 400) { super(message); }
}
export function safeError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  const status = typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0;
  if (status === 401 || status === 403) return new AppError('PROVIDER_AUTH_ERROR', 'The AI service could not authenticate. Ask the demo operator to check its configuration.', 502);
  if (status === 402) return new AppError('INSUFFICIENT_CREDITS', 'The AI service has insufficient credits. Contact the demo operator.', 502);
  if (status === 429) return new AppError('RATE_LIMITED', 'The service is busy. Wait a moment before checking again.', 429);
  return new AppError('PROVIDER_UNAVAILABLE', 'The AI service could not be reached. If a job was submitted, check its status before starting another.', 503);
}
