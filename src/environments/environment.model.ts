export interface EnvironmentConfig {
  readonly production: boolean;
  readonly apiUrl: string;
  readonly appName: string;
  readonly useMockApi: boolean;
  readonly requestTimeoutMs: number;
}
