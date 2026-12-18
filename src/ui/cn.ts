export type ClassValue = string | false | null | undefined;

/**
 * Join the truthy classes a component was given. The viewer has no Tailwind
 * compiler, so this deliberately does not try to merge conflicting utilities.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(' ');
}
