import { StatusCodes } from 'http-status-codes';

import { ApiError } from '@/shared/http/api-error.error';
import { errorCodes } from '@/shared/http/error-codes.constant';

type DependencyCount = {
  name: string;
  count: number;
};

class DeleteConstraintValidationService {
  throwIfInUse(entity: string, id: bigint, dependencies: DependencyCount[]) {
    const activeDependencies = dependencies.filter((dependency) => dependency.count > 0);

    if (activeDependencies.length === 0) {
      return;
    }

    const references = activeDependencies
      .map((dependency) => `${dependency.name} (${dependency.count})`)
      .join(', ');

    throw new ApiError(
      errorCodes.common.resourceInUse,
      `${entity} is in use by: ${references}`,
      StatusCodes.CONFLICT,
      {
        entity,
        id: id.toString(),
        dependencies: activeDependencies,
      }
    );
  }
}

export default new DeleteConstraintValidationService();
