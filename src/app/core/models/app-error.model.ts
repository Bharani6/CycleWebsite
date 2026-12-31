export interface AppError {
  readonly status: number;
  readonly code: string;
  readonly userMessage: string;
  readonly timestamp: string;
}
