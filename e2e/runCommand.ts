import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { SERVER_ENVIRONMENT } from 'e2e/environment';

/** Runs a command of the server and returns what it prints. */
export default async function runCommand(...args: string[]): Promise<string> {
  const { stdout } = await promisify(execFile)('./bin/databasecamp', args, {
    env: { ...process.env, ...SERVER_ENVIRONMENT },
  });
  return stdout;
}
