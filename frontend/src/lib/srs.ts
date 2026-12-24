export function nextDue(rating: number): string {
  const days = rating <= 1 ? 0 : rating === 2 ? 1 : rating === 3 ? 3 : rating === 4 ? 7 : 21;
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
