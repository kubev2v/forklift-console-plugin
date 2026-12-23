import {
  CertificateValidationMode,
  HypervTransferMethod,
  ProviderFormFieldId,
} from 'src/providers/create/fields/constants';
import type { CreateProviderFormData } from 'src/providers/create/types';
import { type OpenstackAuthType, VSphereEndpointType } from 'src/providers/utils/constants';

import type { IoK8sApiCoreV1Secret, V1beta1Provider } from '@forklift-ui/types';
import { getSdkEndpoint, getType, getUrl } from '@utils/crds/common/selectors';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { getCACertValue } from './getCACertValue';
import { getDecodedValue } from './getDecodedValue';

export const getDefaultFormValues = (
  secret: IoK8sApiCoreV1Secret,
  provider: V1beta1Provider,
): Partial<CreateProviderFormData> => {
  const providerType = getType(provider);
  const sdkEndpoint = getSdkEndpoint(provider) as VSphereEndpointType;
  const insecureSkipVerify = getDecodedValue(secret?.data?.insecureSkipVerify) === 'true';

  const baseValues: Partial<CreateProviderFormData> = {
    [ProviderFormFieldId.CaCertificate]: getCACertValue(secret) ?? '',
    [ProviderFormFieldId.CertificateValidation]: insecureSkipVerify
      ? CertificateValidationMode.Skip
      : CertificateValidationMode.Configure,
    [ProviderFormFieldId.ProviderType]: providerType,
  };

  switch (providerType) {
    case PROVIDER_TYPES.vsphere:
      return {
        ...baseValues,
        [ProviderFormFieldId.VsphereEndpointType]: sdkEndpoint ?? VSphereEndpointType.VCenter,
        [ProviderFormFieldId.VspherePassword]: getDecodedValue(secret?.data?.password) ?? '',
        [ProviderFormFieldId.VsphereUrl]: getUrl(provider) ?? '',
        [ProviderFormFieldId.VsphereUsername]: getDecodedValue(secret?.data?.user) ?? '',
      };

    case PROVIDER_TYPES.ovirt:
      return {
        ...baseValues,
        [ProviderFormFieldId.OvirtPassword]: getDecodedValue(secret?.data?.password) ?? '',
        [ProviderFormFieldId.OvirtUrl]: getUrl(provider) ?? '',
        [ProviderFormFieldId.OvirtUsername]: getDecodedValue(secret?.data?.user) ?? '',
      };

    case PROVIDER_TYPES.openshift:
      return {
        ...baseValues,
        [ProviderFormFieldId.OpenshiftUrl]: getUrl(provider) ?? '',
        [ProviderFormFieldId.ServiceAccountToken]: getDecodedValue(secret?.data?.token) ?? '',
      };

    case PROVIDER_TYPES.openstack: {
      const authType = getDecodedValue(secret?.data?.authType);
      return {
        ...baseValues,
        [ProviderFormFieldId.OpenstackApplicationCredentialId]:
          getDecodedValue(secret?.data?.applicationCredentialID) ?? '',
        [ProviderFormFieldId.OpenstackApplicationCredentialName]:
          getDecodedValue(secret?.data?.applicationCredentialName) ?? '',
        [ProviderFormFieldId.OpenstackApplicationCredentialSecret]:
          getDecodedValue(secret?.data?.applicationCredentialSecret) ?? '',
        [ProviderFormFieldId.OpenstackAuthType]: authType as OpenstackAuthType,
        [ProviderFormFieldId.OpenstackDomainName]: getDecodedValue(secret?.data?.domainName) ?? '',
        [ProviderFormFieldId.OpenstackPassword]: getDecodedValue(secret?.data?.password) ?? '',
        [ProviderFormFieldId.OpenstackProjectId]: getDecodedValue(secret?.data?.projectID) ?? '',
        [ProviderFormFieldId.OpenstackProjectName]:
          getDecodedValue(secret?.data?.projectName) ?? '',
        [ProviderFormFieldId.OpenstackRegionName]: getDecodedValue(secret?.data?.regionName) ?? '',
        [ProviderFormFieldId.OpenstackToken]: getDecodedValue(secret?.data?.token) ?? '',
        [ProviderFormFieldId.OpenstackUrl]: getUrl(provider) ?? '',
        [ProviderFormFieldId.OpenstackUserId]: getDecodedValue(secret?.data?.userID) ?? '',
        [ProviderFormFieldId.OpenstackUsername]: getDecodedValue(secret?.data?.username) ?? '',
      };
    }

    case PROVIDER_TYPES.hyperv: {
      const smbUser = getDecodedValue(secret?.data?.smbUser);
      const smbPassword = getDecodedValue(secret?.data?.smbPassword);
      const hasSeparateSmbCredentials = Boolean(smbUser ?? smbPassword);
      const transferMethod =
        provider?.spec?.settings?.hyperVTransferMethod === HypervTransferMethod.ISCSI
          ? HypervTransferMethod.ISCSI
          : HypervTransferMethod.SMB;

      return {
        ...baseValues,
        [ProviderFormFieldId.HypervHost]: getUrl(provider) ?? '',
        [ProviderFormFieldId.HypervPassword]: getDecodedValue(secret?.data?.password) ?? '',
        [ProviderFormFieldId.HypervUsername]: getDecodedValue(secret?.data?.username) ?? '',
        [ProviderFormFieldId.SmbPassword]: smbPassword ?? '',
        [ProviderFormFieldId.SmbUrl]: getDecodedValue(secret?.data?.smbUrl) ?? '',
        [ProviderFormFieldId.SmbUser]: smbUser ?? '',
        [ProviderFormFieldId.TransferMethod]: transferMethod,
        [ProviderFormFieldId.UseDifferentSmbCredentials]: hasSeparateSmbCredentials,
      };
    }

    case PROVIDER_TYPES.nutanix:
      return {
        ...baseValues,
        [ProviderFormFieldId.NutanixPassword]: getDecodedValue(secret?.data?.password) ?? '',
        [ProviderFormFieldId.NutanixUrl]: getUrl(provider) ?? '',
        [ProviderFormFieldId.NutanixUsername]: getDecodedValue(secret?.data?.user) ?? '',
      };

    case PROVIDER_TYPES.azure:
      return {
        ...baseValues,
        [ProviderFormFieldId.AzureClientId]: getDecodedValue(secret?.data?.clientId) ?? '',
        [ProviderFormFieldId.AzureClientSecret]: getDecodedValue(secret?.data?.clientSecret) ?? '',
        [ProviderFormFieldId.AzureResourceGroup]:
          getDecodedValue(secret?.data?.resourceGroup) ?? '',
        [ProviderFormFieldId.AzureSubscriptionId]:
          getDecodedValue(secret?.data?.subscriptionId) ?? '',
        [ProviderFormFieldId.AzureTenantId]: getDecodedValue(secret?.data?.tenantId) ?? '',
      };

    case PROVIDER_TYPES.ec2:
      return {
        ...baseValues,
        [ProviderFormFieldId.Ec2AccessKeyId]: getDecodedValue(secret?.data?.accessKeyId) ?? '',
        [ProviderFormFieldId.Ec2SecretAccessKey]:
          getDecodedValue(secret?.data?.secretAccessKey) ?? '',
      };

    case PROVIDER_TYPES.ova:
    case undefined:
    default:
      return baseValues;
  }
};
