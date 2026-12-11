import type { PlacementOption } from './copyAppliancePlacementConfig';

export const toSelectOptions = (
  items: { id: string; name?: string; path?: string }[],
): PlacementOption[] =>
  items
    .filter((item) => item.id)
    .map(({ id, name, path }) => ({
      alternateLabel: path ? name : undefined,
      content: path ?? name ?? id,
      value: id,
    }))
    .sort((a, b) => a.content.localeCompare(b.content));
