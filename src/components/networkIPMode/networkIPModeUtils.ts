import { IgnoreNetwork } from '@utils/mappings/constants';

export const NetworkIPMode = {
  DHCP: 'dhcp',
  Inherit: 'inherit',
  None: 'none',
  Preserve: 'preserve',
} as const;
export type NetworkIPModeValue = (typeof NetworkIPMode)[keyof typeof NetworkIPMode];
export const NETWORK_IP_MODE_INHERIT = NetworkIPMode.Inherit;
type NetworkIPModeOption = {
  label: string;
  value: string;
};

export const getNetworkIPModeOptions = (
  t: (value: string) => string,
): NetworkIPModeOption[] => [
  { label: t('Inherit Plan setting'), value: NetworkIPMode.Inherit },
  { label: t('Preserve static IPs'), value: NetworkIPMode.Preserve },
  { label: t('DHCP'), value: NetworkIPMode.DHCP },
  { label: t('Do not configure IP'), value: NetworkIPMode.None },
];

export const getNetworkIPModeLabel = (
  mode: string | undefined | null,
  t: (value: string) => string,
): string => {
  switch (mode) {
    case NetworkIPMode.DHCP:
      return t('DHCP');
    case NetworkIPMode.None:
      return t('Do not configure IP');
    case NetworkIPMode.Preserve:
      return t('Preserve static IPs');
    case NetworkIPMode.Inherit:
    case undefined:
    case null:
      return t('Inherit Plan setting');
    default:
      return t('Unknown');
  }
};


export const isNetworkIPModeEditableForTargetName = (
  target: { id?: string; name?: string } | undefined,
  isDefaultTarget: (target: { id?: string; name?: string }) => boolean,
): boolean => {
  if (!target || !target.name) {
    return false;
  }
  if (target.name === IgnoreNetwork.Label) {
    return false;
  }

  if (isDefaultTarget(target)) {
    return false;
  }

  return true;
};
