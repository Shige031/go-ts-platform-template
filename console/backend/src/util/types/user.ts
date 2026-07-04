/**
 * Roles
 */
export type UserRole = 'operator' | 'client';
export type CompanyRole = 'owner' | 'member' | 'guest';
export type ProjectRole = 'admin' | 'writer' | 'reader';

export type CompanyRoles = Record<string, CompanyRole>;
export type ProjectRoles = Record<string, ProjectRole>;

/**
 * Permission structure
 */
export interface Permission {
  userRole?: UserRole;
  companyRoles?: CompanyRoles;
  projectRoles?: ProjectRoles;
}

/**
 * Application Domain Model: アプリで扱うユーザー型
 * テンプレートでは Firebase の認証情報（カスタムクレーム）から構成する。
 * 権限情報を外部システムで管理する場合は Guard 側で取得処理を差し込むこと。
 */
export interface CurrentUser extends Required<Omit<Permission, 'userRole'>> {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
}
