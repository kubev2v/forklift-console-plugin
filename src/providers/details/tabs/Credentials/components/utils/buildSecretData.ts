import { encode } from 'js-base64';
import {
  CertificateValidationMode,
  HypervTransferMethod,
  ProviderFormFieldId,
} from 'src/providers/create/fields/constants';
import type { CreateProviderFormData } from 'src/providers/create/types';
import { getAuthTypeValue } from 'src/providers/create/utils/buildOpenstackProviderResources';
import { CA_CERT_SECRET_KEY } from 'src/providers/utils/constants';
import { getEc2Url } from 'src/providers/utils/helpers/getEc2Url';

import type { V1beta1Provider } from '@forklift-ui/types';
import { getType } from '@utils/crds/common/selectors';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { getOpenstackFieldsByAuthType } from './getOpenstackFieldsByAuthType';
// Mapping from secret data keys to form field IDs (not actual credentials, just field name mapping)
const secretKeyToFormFieldId: Record<string, keyof typeof ProviderFormFieldId> = {
  applicationCredentialID: 'OpenstackApplicationCredentialId',
  applicationCredentialName: 'OpenstackApplicationCredentialName',
  applicationCredentialSecret: 'OpenstackApplicationCredentialSecret',
  domainName: 'OpenstackDomainName',
  password: 'OpenstackPassword', // NOSONAR - This is a field name mapping, not a hardcoded credential
  projectID: 'OpenstackProjectId',
  projectName: 'OpenstackProjectName',
  regionName: 'OpenstackRegionName',
  token: 'OpenstackToken',
  userID: 'OpenstackUserId',
  username: 'OpenstackUsername',
};

/**
 * Build the secret data from form values
 */
export const buildSecretData = (
  formData: Partial<CreateProviderFormData>,
  provider: V1beta1Provider,
): Record<string, string> => {
  const providerType = getType(provider);
  const insecureSkipVerify =
    formData[ProviderFormFieldId.CertificateValidation] === CertificateValidationMode.Skip;

  const baseData: Record<string, string> = {
    insecureSkipVerify: encode(insecureSkipVerify.toString()),
  };

  if (!insecureSkipVerify && formData[ProviderFormFieldId.CaCertificate]) {
    baseData[CA_CERT_SECRET_KEY] = encode(formData[ProviderFormFieldId.CaCertificate] ?? '');
  }

  switch (providerType) {
    case PROVIDER_TYPES.vsphere:
      return {
        ...baseData,
        password: encode(formData[ProviderFormFieldId.VspherePassword] ?? ''),
        user: encode(formData[ProviderFormFieldId.VsphereUsername] ?? ''),
      };

    case PROVIDER_TYPES.ovirt:
      return {
        ...baseData,
        password: encode(formData[ProviderFormFieldId.OvirtPassword] ?? ''),
        user: encode(formData[ProviderFormFieldId.OvirtUsername] ?? ''),
      };

    case PROVIDER_TYPES.openshift:
      return {
        ...baseData,
        token: encode(formData[ProviderFormFieldId.ServiceAccountToken] ?? ''),
      };

    case PROVIDER_TYPES.openstack: {
      const authType = formData[ProviderFormFieldId.OpenstackAuthType];
      const data: Record<string, string> = {
        ...baseData,
        authType: encode(getAuthTypeValue(authType)),
      };

      // Get only the fields that are allowed for this auth type
      const allowedFields = getOpenstackFieldsByAuthType(authType);

      // Add only the fields that are relevant for the selected auth type
      for (const secretKey of Object.keys(allowedFields)) {
        const formFieldKey = secretKeyToFormFieldId[secretKey];
        if (formFieldKey) {
          const formFieldId = ProviderFormFieldId[formFieldKey];
          const value = (formData as Record<string, unknown>)[formFieldId];
          if (typeof value === 'string' && value) {
            data[secretKey] = encode(value);
          }
        }
      }

      return data;
    }

    case PROVIDER_TYPES.hyperv: {
      const isIscsi = formData[ProviderFormFieldId.TransferMethod] === HypervTransferMethod.ISCSI;
      const hypervData: Record<string, string> = {
        ...baseData,
        password: encode(formData[ProviderFormFieldId.HypervPassword] ?? ''),
        username: encode(formData[ProviderFormFieldId.HypervUsername] ?? ''),
      };

      if (!isIscsi) {
        hypervData.smbUrl = encode(formData[ProviderFormFieldId.SmbUrl] ?? '');

        if (formData[ProviderFormFieldId.UseDifferentSmbCredentials]) {
          if (formData[ProviderFormFieldId.SmbUser]) {
            hypervData.smbUser = encode(formData[ProviderFormFieldId.SmbUser] ?? '');
          }
          if (formData[ProviderFormFieldId.SmbPassword]) {
            hypervData.smbPassword = encode(formData[ProviderFormFieldId.SmbPassword] ?? '');
          }
        }
      }

      return hypervData;
    }

    case PROVIDER_TYPES.nutanix:
      return {
        ...baseData,
        password: encode(formData[ProviderFormFieldId.NutanixPassword] ?? ''),
        user: encode(formData[ProviderFormFieldId.NutanixUsername] ?? ''),
      };

    case PROVIDER_TYPES.azure: {
      const azureData: Record<string, string> = {
        clientId: encode(formData[ProviderFormFieldId.AzureClientId] ?? ''),
        clientSecret: encode(formData[ProviderFormFieldId.AzureClientSecret] ?? ''),
        subscriptionId: encode(formData[ProviderFormFieldId.AzureSubscriptionId] ?? ''),
        tenantId: encode(formData[ProviderFormFieldId.AzureTenantId] ?? ''),
      };
      const resourceGroup = formData[ProviderFormFieldId.AzureResourceGroup]?.trim();

      if (resourceGroup) {
        azureData.resourceGroup = encode(resourceGroup);
      }

      return azureData;
    }

    case PROVIDER_TYPES.ec2: {
      const ec2Region = provider?.spec?.settings?.ec2Region ?? '';

      return {
        accessKeyId: encode(formData[ProviderFormFieldId.Ec2AccessKeyId] ?? ''),
        insecureSkipVerify: encode('false'),
        region: encode(ec2Region),
        secretAccessKey: encode(formData[ProviderFormFieldId.Ec2SecretAccessKey] ?? ''),
        url: encode(getEc2Url(ec2Region)),
      };
    }

    case PROVIDER_TYPES.ova:
    case undefined:
    default:
      return baseData;
  }
};
