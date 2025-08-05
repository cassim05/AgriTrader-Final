import { User } from '@/types';

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'john@farmer.com',
    name: 'John Farmer',
    phone: '(512) 555-1234',
    location: 'Austin, TX',
    role: 'user',
    createdAt: '2025-01-15T10:30:00Z'
  },
  {
    id: '2',
    email: 'sarah@shepherd.com',
    name: 'Sarah Shepherd',
    phone: '(406) 555-5678',
    location: 'Bozeman, MT',
    role: 'user',
    createdAt: '2025-02-20T14:45:00Z'
  },
  {
    id: '3',
    email: 'mike@poultry.com',
    name: 'Mike Poultry',
    phone: '(503) 555-9012',
    location: 'Portland, OR',
    role: 'user',
    createdAt: '2025-03-10T09:15:00Z'
  },
  {
    id: '4',
    email: 'lisa@goatherd.com',
    name: 'Lisa Goatherd',
    phone: '(802) 555-3456',
    location: 'Burlington, VT',
    role: 'user',
    createdAt: '2025-04-05T16:20:00Z'
  },
  {
    id: '5',
    email: 'tom@swineherd.com',
    name: 'Tom Swineherd',
    phone: '(919) 555-7890',
    location: 'Raleigh, NC',
    role: 'user',
    createdAt: '2025-05-12T11:30:00Z'
  },
  {
    id: '6',
    email: 'emily@equestrian.com',
    name: 'Emily Equestrian',
    phone: '(859) 555-2345',
    location: 'Lexington, KY',
    role: 'user',
    createdAt: '2025-06-18T13:40:00Z'
  },
  {
    id: '7',
    email: 'admin@agritrader.com',
    name: 'Admin User',
    phone: '(800) 555-0000',
    location: 'Chicago, IL',
    role: 'admin',
    twoFactorEnabled: true,
    createdAt: '2025-01-01T00:00:00Z'
  },
  {
    id: '8',
    email: 'superadmin@agritrader.com',
    name: 'Super Administrator',
    phone: '(800) 555-0001',
    location: 'San Francisco, CA',
    role: 'superadmin',
    twoFactorEnabled: true,
    createdAt: '2025-01-01T00:00:00Z'
  },
  {
    id: '9',
    email: 'moderator@agritrader.com',
    name: 'Content Moderator',
    phone: '(800) 555-0002',
    location: 'Austin, TX',
    role: 'moderator',
    twoFactorEnabled: true,
    createdAt: '2025-01-01T00:00:00Z'
  }
];