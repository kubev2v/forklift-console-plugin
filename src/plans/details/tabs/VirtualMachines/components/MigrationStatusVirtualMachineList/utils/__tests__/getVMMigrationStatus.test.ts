import type {
  V1beta1PlanStatusMigrationVms,
  V1beta1PlanStatusMigrationVmsConditions,
  V1beta1PlanStatusMigrationVmsPipeline,
} from '@forklift-ui/types';
import { describe, expect, it } from '@jest/globals';
import { mockI18n } from '@test-utils/mockI18n';
import { CATEGORY_TYPES, CONDITION_STATUS, taskStatuses } from '@utils/constants';

mockI18n();

import { getVMMigrationStatus, WAIT_FOR_GUEST_REBOOTS_NAME } from '../utils';

const condition = (
  type: string,
  status: string = CONDITION_STATUS.TRUE,
): V1beta1PlanStatusMigrationVmsConditions => ({
  category: 'Advisory',
  lastTransitionTime: '2024-01-01T00:00:00Z',
  status,
  type,
});

const createPipelineStep = (
  phase: string,
  overrides: Partial<V1beta1PlanStatusMigrationVmsPipeline> = {},
): V1beta1PlanStatusMigrationVmsPipeline => ({
  name: phase,
  phase,
  progress: { completed: 0, total: 1 },
  ...overrides,
});

const vm = (
  overrides: Partial<V1beta1PlanStatusMigrationVms> = {},
): V1beta1PlanStatusMigrationVms =>
  ({
    pipeline: [createPipelineStep(taskStatuses.running)],
    ...overrides,
  }) as V1beta1PlanStatusMigrationVms;

describe('getVMMigrationStatus', () => {
  it('returns Failed when Failed condition is True', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          conditions: [condition(CATEGORY_TYPES.FAILED)],
        }),
      }),
    ).toBe('Failed');
  });

  it('returns Succeeded when Succeeded condition is True', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          conditions: [condition(CATEGORY_TYPES.SUCCEEDED)],
        }),
      }),
    ).toBe('Succeeded');
  });

  it('prefers Failed over Succeeded when both True', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          conditions: [condition(CATEGORY_TYPES.FAILED), condition(CATEGORY_TYPES.SUCCEEDED)],
        }),
      }),
    ).toBe('Failed');
  });

  it('returns Waiting when VM phase is CopyingPaused', () => {
    expect(getVMMigrationStatus({ statusVM: vm({ phase: 'CopyingPaused' }) })).toBe('Waiting');
  });

  it('returns NotStarted when first pipeline step is Pending', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({ pipeline: [createPipelineStep(taskStatuses.pending)] }),
      }),
    ).toBe('NotStarted');
  });

  it('returns Running when started and not completed', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          completed: undefined,
          pipeline: [createPipelineStep(taskStatuses.running)],
          started: 't0',
        }),
      }),
    ).toBe('Running');
  });

  it('returns Unknown for completed migrations without success/fail conditions', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          completed: 't1',
          pipeline: [createPipelineStep(taskStatuses.completed)],
          started: 't0',
        }),
      }),
    ).toBe('Unknown');
  });

  it('returns "post-migration setup" for a vm in reboot stage', () => {
    expect(
      getVMMigrationStatus({
        statusVM: vm({
          pipeline: [
            createPipelineStep(taskStatuses.completed, { name: 'VirtualMachineCreation' }),
            createPipelineStep(taskStatuses.running, { name: WAIT_FOR_GUEST_REBOOTS_NAME }),
          ],
          started: 't0',
        }),
      }),
    ).toBe('Post-migration setup');
  });

  it('returns Unknown when statusVM is undefined', () => {
    expect(getVMMigrationStatus({ statusVM: undefined })).toBe('Unknown');
  });

  it('throws when statusVM exists but pipeline is missing', () => {
    expect(() =>
      getVMMigrationStatus({
        statusVM: vm({
          completed: 't1',
          pipeline: undefined,
          started: 't0',
        }),
      }),
    ).toThrow();
  });
});
