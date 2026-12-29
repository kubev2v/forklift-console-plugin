export const labeled = (
  kind: string,
  vmID: string,
  name: string,
): { kind: string; metadata: { labels: { vmID: string }; name: string } } => ({
  metadata: { labels: { vmID }, name },
  kind,
});
