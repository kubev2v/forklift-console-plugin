import { defaultTargetPowerStateOption } from 'src/plans/constants';
import { QUAY_FORKLIFT_HOOK_RUNNER_IMAGE } from 'src/plans/details/tabs/Hooks/utils/constants';
import { defaultStorageMapping } from 'src/storageMaps/utils/constants';

import {
  getDefaultNetMapping,
  NetworkMapFieldId,
  NetworkMapType,
} from '@utils/mappings/networkMap';
import { StorageMapFieldId } from '@utils/storage/types';

import {
  CustomScriptsFieldId,
  CustomScriptsType,
  DefaultScript,
} from '../steps/customization-scripts/constants';
import { GeneralFormFieldId } from '../steps/general-information/constants';
import {
  AapFormFieldId,
  HOOK_SOURCE_NONE,
  HooksFormFieldId,
  MigrationHookFieldId,
} from '../steps/migration-hooks/constants';
import {
  defaultDiskPassPhrase,
  DiskDecryptionType,
  OtherSettingsFormFieldId,
} from '../steps/other-settings/constants';
import { CreatePlanStorageMapFieldId, StorageMapType } from '../steps/storage-map/constants';
import { defaultVms, VmFormFieldId } from '../steps/virtual-machines/constants';
import type { CreatePlanFormData } from '../types';

/**
 * Returns the default form values used when initializing the migration plan form.
 * Accepts optional overrides for `planProject` and `sourceProvider`.
 */
export const getDefaultFormValues = (
  initialValues?: Partial<Pick<CreatePlanFormData, 'planProject' | 'sourceProvider'>>,
): Partial<CreatePlanFormData> => {
  return {
    [AapFormFieldId.AapPostHookJobTemplateId]: undefined,
    [AapFormFieldId.AapPostHookJobTemplateName]: undefined,
    [AapFormFieldId.AapPreHookJobTemplateId]: undefined,
    [AapFormFieldId.AapPreHookJobTemplateName]: undefined,
    [AapFormFieldId.HookSource]: HOOK_SOURCE_NONE,
    [CreatePlanStorageMapFieldId.StorageMapType]: StorageMapType.Existing,
    [CustomScriptsFieldId.Scripts]: [DefaultScript],
    [CustomScriptsFieldId.ScriptsType]: CustomScriptsType.Existing,
    [GeneralFormFieldId.PlanProject]: initialValues?.planProject,
    [GeneralFormFieldId.ShowDefaultProjects]: false,
    [GeneralFormFieldId.SourceProvider]: initialValues?.sourceProvider,
    [HooksFormFieldId.PostMigration]: {
      [MigrationHookFieldId.EnableHook]: false,
      [MigrationHookFieldId.HookRunnerImage]: QUAY_FORKLIFT_HOOK_RUNNER_IMAGE,
    },
    [HooksFormFieldId.PreMigration]: {
      [MigrationHookFieldId.EnableHook]: false,
      [MigrationHookFieldId.HookRunnerImage]: QUAY_FORKLIFT_HOOK_RUNNER_IMAGE,
    },
    [NetworkMapFieldId.NetworkMap]: [getDefaultNetMapping()],
    [NetworkMapFieldId.NetworkMapType]: NetworkMapType.Existing,
    [OtherSettingsFormFieldId.DiskDecryptionPassPhrases]: [defaultDiskPassPhrase],
    [OtherSettingsFormFieldId.DiskDecryptionType]: DiskDecryptionType.New,
    [OtherSettingsFormFieldId.ExistingLUKSSecret]: undefined,
    [OtherSettingsFormFieldId.InstanceTypes]: {},
    [OtherSettingsFormFieldId.MigrateSharedDisks]: true,
    [OtherSettingsFormFieldId.PreserveStaticIps]: true,
    [OtherSettingsFormFieldId.SkipNicMacAddress]: false,
    [OtherSettingsFormFieldId.SkipNicPciAddress]: false,
    [OtherSettingsFormFieldId.TargetPowerState]: defaultTargetPowerStateOption,
    [StorageMapFieldId.StorageMap]: [defaultStorageMapping],
    [VmFormFieldId.Vms]: defaultVms,
  };
};
