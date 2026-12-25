const MISSING_MARK = '—';

export function displayOrDash(value: string | null): string {
  return value ?? MISSING_MARK;
}
