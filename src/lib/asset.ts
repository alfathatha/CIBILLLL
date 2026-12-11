export function asset(source: string): string {
  if (!source) return source;
  if (/^(https?:|data:|blob:)/.test(source)) return source;
  if (source.startsWith(import.meta.env.BASE_URL)) return source;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedSource = source.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedSource}`;
}