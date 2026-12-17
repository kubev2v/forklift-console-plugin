import type { NameTemplateType } from 'src/plans/details/utils/nameTemplateOverrides';

export type NameTemplateOverridePopoverProps = {
  canApply: boolean;
  onApply: () => Promise<unknown>;
  templateType: NameTemplateType;
  triggerLabel: string;
  vmNames: string[];
};
