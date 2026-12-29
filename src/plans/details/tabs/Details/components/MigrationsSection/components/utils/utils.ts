import {
  type MigrationVirtualMachinesStatusesCounts,
  MigrationVirtualMachineStatus,
} from 'src/plans/details/components/PlanStatus/utils/types';

export const getMigrationStatusLabel = (
  vmStatuses: MigrationVirtualMachinesStatusesCounts,
  migrationVMsCounts: number | undefined,
): MigrationVirtualMachineStatus | null => {
  if (vmStatuses[MigrationVirtualMachineStatus.InProgress].count > 0) {
    return MigrationVirtualMachineStatus.InProgress;
  }
  if (vmStatuses[MigrationVirtualMachineStatus.Failed].count > 0) {
    return MigrationVirtualMachineStatus.Failed;
  }
  if (vmStatuses[MigrationVirtualMachineStatus.Paused].count > 0) {
    return MigrationVirtualMachineStatus.Paused;
  }
  if (vmStatuses[MigrationVirtualMachineStatus.Succeeded].count === migrationVMsCounts) {
    return MigrationVirtualMachineStatus.Succeeded;
  }

  return null;
};
