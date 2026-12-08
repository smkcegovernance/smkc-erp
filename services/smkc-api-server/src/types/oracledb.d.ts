declare module "oracledb" {
  export const OUT_FORMAT_OBJECT: number;
  export let outFormat: number;

  export type BindParameters = Record<string, unknown> | unknown[];

  export interface Result<T = Record<string, unknown>> {
    rows?: T[];
    rowsAffected?: number;
  }

  export interface Connection {
    callTimeout: number;
    execute<T = Record<string, unknown>>(
      sql: string,
      bindParams?: BindParameters
    ): Promise<Result<T>>;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    close(): Promise<void>;
  }

  export interface Pool {
    getConnection(): Promise<Connection>;
    close(drainTime?: number): Promise<void>;
  }

  export interface PoolAttributes {
    user: string;
    password: string;
    connectString: string;
    poolMin?: number;
    poolMax?: number;
    poolIncrement?: number;
    queueTimeout?: number;
  }

  export function createPool(config: PoolAttributes): Promise<Pool>;

  const oracledb: {
    OUT_FORMAT_OBJECT: number;
    outFormat: number;
    createPool: typeof createPool;
  };
  export default oracledb;
}
