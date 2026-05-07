import { UserRole, UserStatus, UserProfile } from '../types';

export function hasPermission(user: UserProfile | null, action: string): boolean {
  if (!user || user.status !== UserStatus.ACTIVE) return false;
  if (user.role === UserRole.SUPER_ADMIN) return true;

  const permissions: Record<UserRole, string[]> = {
    [UserRole.SUPER_ADMIN]: ['all'],
    [UserRole.CASHIER]: [
      'manage_farmers',
      'input_prices',
      'input_transactions',
      'print_nota',
      'manage_debts',
      'manage_cash',
      'view_reports',
      'export_reports',
    ],
    [UserRole.OWNER]: [
      'view_reports',
      'view_dashboard_owner',
    ],
  };

  const userPerms = permissions[user.role] || [];
  return userPerms.includes(action) || userPerms.includes('all');
}

export function getRedirectPath(role: UserRole): string {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return '/admin';
    case UserRole.CASHIER:
      return '/cashier';
    case UserRole.OWNER:
      return '/owner';
    default:
      return '/login';
  }
}
