/**
 * Convert a raw full name into a short, public-facing display name
 * showing only the first and the last word.
 *
 * Examples:
 *   "Tharlyn Pierre"                  → "Tharlyn Pierre"
 *   "João Pedro da Silva"             → "João Silva"
 *   "Maria Fernanda Oliveira Santos"  → "Maria Santos"
 *   "Tharlyn"                         → "Tharlyn"
 */
export function toShortDisplayName(raw: string | null | undefined): string {
  if (!raw) return "";
  const parts = raw
    .trim()
    .split(/\s+/)
    .filter((p) => p && !/^(da|de|do|das|dos|e|del|la|le)$/i.test(p));
  if (parts.length === 0) return raw.trim();
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1]}`;
}