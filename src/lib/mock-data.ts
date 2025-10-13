import { User, ServiceRequest } from './types';

// Mock users for demo purposes
export const mockUsers: (User & { password: string })[] = [
  {
    id: '1',
    email: 'admin@railway.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    department: 'IT Department',
    phone: '+1-555-0100'
  },
  {
    id: '2',
    email: 'tech@railway.com',
    password: 'tech123',
    name: 'John Technician',
    role: 'technician',
    department: 'Maintenance',
    phone: '+1-555-0101'
  },
  {
    id: '3',
    email: 'employee@railway.com',
    password: 'emp123',
    name: 'Jane Employee',
    role: 'employee',
    department: 'Operations',
    phone: '+1-555-0102'
  },
  {
    id: '4',
    email: 'tech2@railway.com',
    password: 'tech123',
    name: 'Mike Technician',
    role: 'technician',
    department: 'Maintenance',
    phone: '+1-555-0103'
  }
];

export const mockServiceRequests: ServiceRequest[] = [
  {
    id: '1',
    applianceName: 'Office Printer HP-2500',
    applianceCategory: 'Printer',
    location: 'Floor 3 - Room 305',
    description: 'Printer not responding. Paper jam error showing on display.',
    priority: 'high',
    status: 'in-progress',
    createdBy: '3',
    createdByName: 'Jane Employee',
    assignedTo: '2',
    assignedToName: 'John Technician',
    createdAt: '2025-10-12T09:30:00Z',
    updatedAt: '2025-10-12T10:15:00Z',
    notes: 'Cleared paper jam, running diagnostics.'
  },
  {
    id: '2',
    applianceName: 'Conference Room AC',
    applianceCategory: 'AC',
    location: 'Floor 2 - Conference Room A',
    description: 'AC not cooling properly. Temperature remains high.',
    priority: 'medium',
    status: 'pending',
    createdBy: '3',
    createdByName: 'Jane Employee',
    createdAt: '2025-10-13T08:00:00Z',
    updatedAt: '2025-10-13T08:00:00Z'
  },
  {
    id: '3',
    applianceName: 'Desktop Computer Station 12',
    applianceCategory: 'Computer',
    location: 'Floor 1 - Workstation Area',
    description: 'Computer won\'t boot. Black screen on startup.',
    priority: 'high',
    status: 'completed',
    createdBy: '3',
    createdByName: 'Jane Employee',
    assignedTo: '4',
    assignedToName: 'Mike Technician',
    createdAt: '2025-10-10T14:20:00Z',
    updatedAt: '2025-10-11T11:30:00Z',
    completedAt: '2025-10-11T11:30:00Z',
    notes: 'Replaced faulty RAM module. System working normally.'
  },
  {
    id: '4',
    applianceName: 'Coffee Machine Deluxe',
    applianceCategory: 'Coffee Machine',
    location: 'Floor 3 - Break Room',
    description: 'Coffee machine leaking water from bottom.',
    priority: 'low',
    status: 'pending',
    createdBy: '3',
    createdByName: 'Jane Employee',
    createdAt: '2025-10-13T07:45:00Z',
    updatedAt: '2025-10-13T07:45:00Z'
  }
];
