export interface IUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  role?: IRole;
  warehouseIds?: string[];
  warehouses?: IUserWarehouse[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRole {
  id: string;
  name: string;
  description?: string;
  permissions: IPermission[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPermission {
  id: string;
  resource: string;
  action: PermissionAction;
  description?: string;
}

export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'approve' | 'export';

export interface IUserWarehouse {
  userId: string;
  warehouseId: string;
  isDefault: boolean;
}

export interface ICreateUserDto {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: string;
  warehouseIds?: string[];
}

export interface IUpdateUserDto {
  email?: string;
  firstName?: string;
  lastName?: string;
  roleId?: string;
  warehouseIds?: string[];
  isActive?: boolean;
}

export interface ILoginDto {
  username: string;
  password: string;
}

export interface IAuthResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  user: IUser;
}

export interface ITokenPayload {
  sub: string;
  username: string;
  email: string;
  roleId: string;
  roleName: string;
  permissions: string[];
  warehouseIds: string[];
  iat: number;
  exp: number;
}
