import { CURRENCIES } from '@/lib/portfolio/validation'

export function currencyOptionsIncluding(value: string): string[] {
  const supported: string[] = [...CURRENCIES]
  return supported.includes(value) ? supported : [...supported, value]
}
