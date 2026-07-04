import { Injectable } from '@nestjs/common';
import { CompanyRole, CurrentUser, ProjectRole } from '../types/user';
import { AppError } from '../exception/exception';

type HasPermissionParams = {
  currentUser: CurrentUser;
  targetCompanyId: string;
  requiredCompanyRole: CompanyRole[];
  targetProjectId?: string;
  requiredProjectRole?: ProjectRole[];
};

@Injectable()
export class HasPermissionGuardRail {
  assert(params: HasPermissionParams): void {
    const ok = this.hasPermission(params);
    if (ok) return;

    throw new AppError('権限がありません', {
      type: 'FORBIDDEN',
      statusCode: 403,
      shouldReport: false,
      description: {
        targetCompanyId: params.targetCompanyId,
        targetProjectId: params.targetProjectId,
        requiredCompanyRole: params.requiredCompanyRole,
        requiredProjectRole: params.requiredProjectRole,
      },
    });
  }

  private hasPermission({
    currentUser,
    targetCompanyId,
    targetProjectId,
    requiredCompanyRole,
    requiredProjectRole,
  }: HasPermissionParams) {
    const { role, projectRoles, companyRoles } = currentUser;

    if (role === 'operator') {
      return true;
    }
    const companyRole = companyRoles[targetCompanyId];
    if (companyRole && requiredCompanyRole.includes(companyRole)) {
      return true;
    }

    if (!targetProjectId) {
      return false;
    }

    const projectRole = projectRoles[targetProjectId];
    return !!(projectRole && requiredProjectRole?.includes(projectRole));
  }
}
