export enum EmployeeRole {
  CHEF = 1,
  SHIPPER = 2,
  MANAGER = 3,
  OTHER = 4,
}
export enum EmployeeStatus {
  NEW = 1,
  ACTIVE = 2,
  INACTIVE = 3,
}
export const EmployeeRoleLabels: Record<EmployeeRole, string> = {
  [EmployeeRole.CHEF]: 'bếp',
  [EmployeeRole.SHIPPER]: 'shipper',
  [EmployeeRole.MANAGER]: 'quản lý',
  [EmployeeRole.OTHER]: 'other',
};
