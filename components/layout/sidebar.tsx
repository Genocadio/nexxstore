'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/contexts/auth-context';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);

  // Restore sidebar state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sidebarMinimized');
    if (saved) {
      setIsMinimized(JSON.parse(saved));
    }
  }, []);

  // Save sidebar state to localStorage
  const toggleSidebar = () => {
    const newState = !isMinimized;
    setIsMinimized(newState);
    localStorage.setItem('sidebarMinimized', JSON.stringify(newState));
  };

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/inventory', label: 'Inventory', icon: '📦', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
    { href: '/dashboard/reports', label: 'Reports', icon: '📈', roles: ['ADMIN', 'MANAGER', 'VIEWER'] },
  ];

  const visibleItems = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <div
      className={`bg-gray-900 text-white flex flex-col transition-all duration-300 ${
        isMinimized ? 'w-20' : 'w-64'
      }`}
    >
      <div className={`border-b border-gray-800 flex items-center ${isMinimized ? 'p-3' : 'p-6'}`}>
        {!isMinimized && (
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Inventory</h1>
            <p className="text-sm text-gray-400 mt-1">Management System</p>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="text-gray-400 hover:text-white transition-colors p-1"
          title={isMinimized ? 'Expand' : 'Collapse'}
        >
          {isMinimized ? '→' : '←'}
        </button>
      </div>

      <nav className={`flex-1 ${isMinimized ? 'px-2 py-4 space-y-3' : 'px-4 py-6 space-y-2'}`}>
        {visibleItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={`rounded-lg transition-colors flex items-center justify-center ${
                isMinimized ? 'p-3' : 'px-4 py-2'
              } ${
                isActive(item.href)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
              title={isMinimized ? item.label : ''}
            >
              <span className="text-lg">{item.icon}</span>
              {!isMinimized && <span className="ml-3">{item.label}</span>}
            </div>
          </Link>
        ))}
      </nav>
    </div>
  );
}
