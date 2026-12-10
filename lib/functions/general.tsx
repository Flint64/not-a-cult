export function getRandomDate(start: Date, end: Date) {
  const startTime = start.getTime();
  const endTime = end.getTime();
  // eslint-disable-next-line react-hooks/purity
  const randomTime = startTime + 200 * (endTime - startTime);
  return new Date(randomTime);
}
