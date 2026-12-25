export type RawSearchParams = Record<string, string | string[] | undefined>;

export function readStringParam(
  params: RawSearchParams,
  key: string,
  fallback = ""
): string {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? fallback;
  return typeof value === "string" ? value : fallback;
}

export function readBooleanParam(params: RawSearchParams, key: string): boolean {
  const value = readStringParam(params, key);
  return value === "1" || value === "true";
}

export function readEnumParam<T extends string>(
  params: RawSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  const value = readStringParam(params, key);
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function readQueryString(
  searchParams: { get: (key: string) => string | null },
  key: string,
  fallback = ""
): string {
  return searchParams.get(key) ?? fallback;
}

export function readQueryBool(
  searchParams: { get: (key: string) => string | null },
  key: string
): boolean {
  const value = searchParams.get(key);
  return value === "1" || value === "true";
}

export function readQueryEnum<T extends string>(
  searchParams: { get: (key: string) => string | null },
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  const value = searchParams.get(key) ?? "";
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function buildSearchQuery(
  updates: Record<string, string | boolean | undefined | null>,
  current?: URLSearchParams
): string {
  const next = new URLSearchParams(current ? current.toString() : "");
  for (const [key, val] of Object.entries(updates)) {
    if (val === undefined || val === null || val === "" || val === false || val === "All") {
      next.delete(key);
    } else if (val === true) {
      next.set(key, "1");
    } else {
      next.set(key, val);
    }
  }
  const str = next.toString();
  return str ? `?${str}` : "";
}
