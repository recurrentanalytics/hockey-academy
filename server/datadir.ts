import path from 'node:path';

/** Records live outside the app code. Override with ACADEMY_DATA=/some/folder. */
export function resolveDataDir(): string {
  return path.resolve(process.env.ACADEMY_DATA ?? path.join(process.cwd(), 'data'));
}
