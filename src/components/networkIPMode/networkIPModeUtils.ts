import { IGNORED } from '@utils/constants';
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
  translate: (value: string) => string,
): NetworkIPModeOption[] => [
  { label: translate('Inherit Plan setting'), value: NetworkIPMode.Inherit },
  { label: translate('Preserve static IPs'), value: NetworkIPMode.Preserve },
  { label: translate('DHCP'), value: NetworkIPMode.DHCP },
  { label: translate('Do not configure IP'), value: NetworkIPMode.None },
];

export const getNetworkIPModeLabel = (
  mode: string | undefined | null,
  translate: (value: string) => string,
): string => {
  switch (mode) {
    case NetworkIPMode.DHCP:
      return translate('DHCP');
    case NetworkIPMode.None:
      return translate('Do not configure IP');
    case NetworkIPMode.Preserve:
      return translate('Preserve static IPs');
    case NetworkIPMode.Inherit:
    case undefined:
    case null:
      return translate('Inherit Plan setting');
    default:
      return translate('Unknown');
  }
};


export const isNetworkIPModeEditableForTargetName = (
  target: { id?: string; name?: string } | undefined,
  isDefaultTarget: (target: { id?: string; name?: string }) => boolean,
): boolean => {
  if (!target) {
    return false;
  }
  if (target.id === IGNORED || target.name === IgnoreNetwork.Label) {
    return false;
  }

  if (isDefaultTarget(target)) {
    return false;
  }

  return true;
};
