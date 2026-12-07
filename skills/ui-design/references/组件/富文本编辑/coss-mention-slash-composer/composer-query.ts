export function continuesPastQuery(label: string, queryText: string): boolean {
  if (!queryText) return true;
  const normalizedLabel = label.toLowerCase();
  const normalizedQuery = queryText.toLowerCase();
  return (
    normalizedLabel.startsWith(normalizedQuery) &&
    normalizedLabel.length >= normalizedQuery.length
  );
}
