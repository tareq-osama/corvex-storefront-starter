/**
 * The storefront's display locale for number/date formatting (`Intl.NumberFormat`,
 * `toLocaleDateString`, etc). Reads the same `NEXT_PUBLIC_LOCALE` this template's
 * root layout uses for `<html lang>` — inlined at build time, safe to read from
 * both server and client code.
 */
export function getLocale(): string {
  return process.env.NEXT_PUBLIC_LOCALE || "en"
}
