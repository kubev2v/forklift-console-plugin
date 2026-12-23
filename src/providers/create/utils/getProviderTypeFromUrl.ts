import { PROVIDER_TYPES } from '@utils/providers/constants';

const VALID_PROVIDER_TYPES = new Set<string>(Object.values(PROVIDER_TYPES));

export const getProviderTypeFromUrl = (providerType: string | null): string | undefined =>
  providerType && VALID_PROVIDER_TYPES.has(providerType) ? providerType : undefined;
