import type { TFunction } from "i18next";

export function getSafeTranslatedArray<T>(t: TFunction, key: string): T[] {
  const value = t(key, { returnObjects: true, defaultValue: [] }) as unknown;
  return Array.isArray(value) ? (value as T[]) : [];
}