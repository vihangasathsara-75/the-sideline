export function joinBase(base: string, path: string): string {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const raw = path.replace(/^\/+/, "");
  if (!raw) return normalizedBase;
  const last = raw.split("/").pop() ?? "";
  const isFile = /\.[a-z0-9]+$/i.test(last);
  const body = isFile ? raw.replace(/\/+$/, "") : `${raw.replace(/\/+$/, "")}/`;
  return `${normalizedBase}${body}`;
}

export function withBase(path: string): string {
  const env = import.meta.env as { BASE_URL?: string } | undefined;
  return joinBase(env?.BASE_URL || "/", path);
}
