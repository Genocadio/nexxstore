'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';

export default function Header() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getInitials = () => {
    if (user) {
      return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
    }
    return '?';
  };

  const canAccessInventory = user && (user.role === 'ADMIN' || user.role === 'MANAGER');
  const isHomeActive = pathname === '/dashboard';
  const isInventoryActive = pathname === '/dashboard/inventory';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-1">
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <span className="text-gray-400 text-lg">System</span>
        </div>
        
        <nav className="flex items-center gap-2">
          <Link href="/dashboard">
            <button
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isHomeActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Home
            </button>
          </Link>
          
          {canAccessInventory && (
            <Link href="/dashboard/inventory">
              <button
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isInventoryActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Inventory
              </button>
            </Link>
          )}
        </nav>
      </div>

      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-3 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors"
        >
          <div className="flex flex-col items-end">
            <p className="text-sm font-semibold text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
            {getInitials()}
          </div>
        </button>

        {showDropdown && (
          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <button
              onClick={() => {
                setShowDropdown(false);
                handleLogout();
              }}
              className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors border-t border-gray-200"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
