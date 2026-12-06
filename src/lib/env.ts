function readEnv(name: string): string | undefined {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const value = env?.[name]?.trim();
  return value ? value : undefined;
}

const tokenPattern = /^[A-Za-z0-9_.:-]{8,200}$/;

export function optionalToken(name: string): string | undefined {
  const value = readEnv(name);
  if (!value) return undefined;
  if (!tokenPattern.test(value)) {
    console.warn(`${name} was ignored. Paste the token only, with no quotes or markup.`);
    return undefined;
  }
  return value;
}

export function isPreviewDeploy(): boolean {
  if (readEnv("CF_PAGES") !== "1") return false;
  const branch = readEnv("CF_PAGES_BRANCH");
  return Boolean(branch && branch !== "main");
}
