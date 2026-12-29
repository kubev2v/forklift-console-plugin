import type { FC } from 'react';
import type { RowProps } from 'src/components/common/TableView/types';
import PlanMigrationTypeLabel from 'src/plans/details/components/PlanMigrationTypeLabel/PlanMigrationTypeLabel';
import { getPlanMigrationType } from 'src/plans/details/utils/utils';
import { useForkliftTranslation } from 'src/utils/i18n';

import ExpandableSectionHeading from '@components/ExpandableSectionHeading/ExpandableSectionHeading';
import { PageSection, Stack } from '@patternfly/react-core';

import type { MigrationStatusVirtualMachinePageData } from '../../utils/types';
import { isVirtualMachineCreationCompleted } from '../../utils/utils';

import MigrationCopyAppliancesTable from './components/MigrationCopyAppliancesTable';
import MigrationDataVolumesTable from './components/MigrationDataVolumesTable';
import MigrationJobsTable from './components/MigrationJobsTable';
import MigrationPodsTable from './components/MigrationPodsTable';
import MigrationProgressTable from './components/MigrationProgressTable/MigrationProgressTable';
import MigrationPVCsTable from './components/MigrationPVCsTable';
import MigrationVirtualMachineTable from './components/MigrationVirtualMachineTable';

import './MigrationStatusExpandedPage.scss';

const MigrationStatusExpandedPage: FC<RowProps<MigrationStatusVirtualMachinePageData>> = ({
  resourceData,
}) => {
  const { t } = useForkliftTranslation();

  const { copyAppliances, dvs, jobs, plan, pods, pvcs, pvcsEvents, statusVM, targetNamespace } =
    resourceData;
  const vmCreated = isVirtualMachineCreationCompleted(statusVM);

  return (
    <>
      <PageSection hasBodyWrapper={false}>
        <ExpandableSectionHeading
          initialExpanded
          section={
            <MigrationProgressTable
              plan={plan}
              pods={pods}
              statusVM={statusVM}
              targetNamespace={targetNamespace}
              vmCreated={vmCreated}
              vmName={statusVM?.newName ?? statusVM?.name}
            />
          }
          sectionTitle={
            <>
              {t('Migration progress')}{' '}
              <PlanMigrationTypeLabel migrationType={getPlanMigrationType(plan)} />
            </>
          }
        />
      </PageSection>
      <PageSection hasBodyWrapper={false}>
        <ExpandableSectionHeading
          section={
            <Stack hasGutter>
              <MigrationVirtualMachineTable
                statusVM={statusVM}
                targetNamespace={targetNamespace}
                vmCreated={vmCreated}
              />
              <MigrationPodsTable pods={pods} />
              <MigrationPVCsTable pvcs={pvcs} pvcsEvents={pvcsEvents} />
              <MigrationJobsTable jobs={jobs} />
              <MigrationDataVolumesTable dvs={dvs} />
              <MigrationCopyAppliancesTable copyAppliances={copyAppliances} />
            </Stack>
          }
          sectionTitle={t('Migration resources')}
        />
      </PageSection>
    </>
  );
};

export default MigrationStatusExpandedPage;
