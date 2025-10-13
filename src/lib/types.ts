export type UserRole = 'admin' | 'technician' | 'employee';

export type ServiceStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';

export type ApplianceCategory = 'Computer' | 'Printer' | 'AC' | 'Coffee Machine' | 'Projector' | 'Scanner' | 'Phone System' | 'Other';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  phone?: string;
}

export interface ServiceRequest {
  id: string;
  applianceName: string;
  applianceCategory: ApplianceCategory;
  location: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: ServiceStatus;
  createdBy: string;
  createdByName: string;
  assignedTo?: string;
  assignedToName?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  notes?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  accessToken?: string | null;
}

export interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}
