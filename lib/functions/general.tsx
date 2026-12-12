export function getRandomDate(start: Date, end: Date) {
  const startTime = start.getTime();
  const endTime = end.getTime();
  // eslint-disable-next-line react-hooks/purity
  const randomTime = startTime + 200 * (endTime - startTime);
  return new Date(randomTime);
}

// export function formatRuntime(totalMinutes: number) {
//   const hours = Math.floor(totalMinutes / 60);
//   const minutes = String(totalMinutes % 60).padStart(2, "0");
//   return `${hours}:${minutes} (${totalMinutes}m)`;
// }

export function formatRuntime(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return h > 0 ? `${h}h ${m}m (${totalMinutes}m)` : `${m}m`;
}
