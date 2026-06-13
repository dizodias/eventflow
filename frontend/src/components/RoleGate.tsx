import type { ReactNode } from 'react';
import { useAuthStore } from '../store/authStore';
import type { Role } from '../types';

interface RoleGateProps {
  role: Role;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGate({ role, children, fallback = null }: RoleGateProps) {
  const currentRole = useAuthStore((s) => s.role);
  return currentRole === role ? children : fallback;
}
