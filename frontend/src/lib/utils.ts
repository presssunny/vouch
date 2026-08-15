import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind class lists safely: `clsx` resolves conditionals/arrays,
 * `twMerge` then dedupes conflicting utility classes (e.g. a caller-supplied
 * `p-4` overriding a component's default `p-2`) so the last one wins instead
 * of both landing in the className string.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
