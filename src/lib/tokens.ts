/** Replaces {name} placeholders in every text of a block layout, for example {device} in a heading. */
export function fillTokens<T>(value: T, tokens: Record<string, string>): T {
  if (typeof value === 'string') return value.replace(/\{(\w+)\}/g, (all, key: string) => tokens[key] ?? all) as T
  if (Array.isArray(value)) return value.map((v) => fillTokens(v, tokens)) as T
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillTokens(v, tokens)])) as T
  return value
}
