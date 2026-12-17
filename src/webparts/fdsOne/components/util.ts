export function fmt(iso: string): string {
  if (!iso) return '-';
  const p = iso.split('-');
  if (p.length < 3) return iso;
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return m[parseInt(p[1], 10) - 1] + ' ' + parseInt(p[2], 10) + ', ' + p[0];
}
export function initials(name: string): string {
  const parts = name.replace(/@.*/, '').split(/[\s._-]+/).filter((x) => !!x);
  return ((parts[0] || '?')[0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
export function pctNum(p: string): number { return parseInt((p || '0').replace('%', ''), 10) || 0; }

/** Normalise a person's display name so "Doe, Jane (CTR) - FS, NM" and "doe, jane" match. */
export function normName(n: string): string {
  return (n || '').toLowerCase().replace(/\(.*?\)/g, '').split(' - ')[0].replace(/\s+/g, ' ').trim();
}
export function sameName(a: string, b: string): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase() || normName(a) === normName(b);
}
