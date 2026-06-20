'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/contexts/auth-context';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/inventory', label: 'Inventory', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/search', label: 'Search', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/products', label: 'Products', roles: ['ADMIN'] },
    { href: '/dashboard/stock-in', label: 'Stock In', roles: ['ADMIN', 'MANAGER'] },
    { href: '/dashboard/stock-out', label: 'Stock Out', roles: ['ADMIN', 'MANAGER'] },
    { href: '/dashboard/reports', label: 'Reports', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/alerts', label: 'Alerts', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
  ];

  const visibleItems = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="text-sm text-gray-400 mt-1">Management System</p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {visibleItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={`px-4 py-2 rounded-lg transition-colors ${
                isActive(item.href)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {item.label}
            </div>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <div className="text-sm">
          <p className="text-gray-400">Logged in as</p>
          <p className="font-semibold text-white">{user?.firstName} {user?.lastName}</p>
          <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
        </div>
      </div>
    </div>
  );
}
