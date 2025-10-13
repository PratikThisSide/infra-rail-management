// This file helps seed initial demo data for testing the application
// Run this once when first setting up your account

import { signUp } from './api';

export const seedUsers = async () => {
  const demoUsers = [
    {
      email: 'admin@railway.com',
      password: 'admin123',
      name: 'Admin User',
      role: 'admin',
      department: 'IT Department',
      phone: '+1-555-0100'
    },
    {
      email: 'tech@railway.com',
      password: 'tech123',
      name: 'John Technician',
      role: 'technician',
      department: 'Maintenance',
      phone: '+1-555-0101'
    },
    {
      email: 'tech2@railway.com',
      password: 'tech123',
      name: 'Mike Technician',
      role: 'technician',
      department: 'Maintenance',
      phone: '+1-555-0103'
    },
    {
      email: 'employee@railway.com',
      password: 'emp123',
      name: 'Jane Employee',
      role: 'employee',
      department: 'Operations',
      phone: '+1-555-0102'
    }
  ];

  console.log('Seeding demo users...');
  
  for (const user of demoUsers) {
    const result = await signUp(
      user.email,
      user.password,
      user.name,
      user.role,
      user.department,
      user.phone
    );
    
    if (result.error) {
      console.log(`User ${user.email} might already exist or error: ${result.error}`);
    } else {
      console.log(`Created user: ${user.email}`);
    }
  }
  
  console.log('Seeding complete!');
};
