'use client';

import React from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { mockStockIn, mockStockOut, mockProducts } from '@/lib/mock-data';

export default function DashboardPage() {
  const { user } = useAuth();

  // Calculate some basic metrics
  const totalProducts = mockProducts.length;
  const totalStockIn = mockStockIn.reduce((sum, item) => sum + item.quantity, 0);
  const totalStockOut = mockStockOut.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = mockStockIn.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Products</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalProducts}</p>
            </div>
            <div className="bg-blue-100 rounded-lg p-3">
              <div className="text-blue-600 text-2xl">📦</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Stock In</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalStockIn}</p>
            </div>
            <div className="bg-green-100 rounded-lg p-3">
              <div className="text-green-600 text-2xl">📥</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Stock Out</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalStockOut}</p>
            </div>
            <div className="bg-red-100 rounded-lg p-3">
              <div className="text-red-600 text-2xl">📤</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">${(totalValue / 1000).toFixed(1)}K</p>
            </div>
            <div className="bg-purple-100 rounded-lg p-3">
              <div className="text-purple-600 text-2xl">💰</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">System Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Current User:</span>
            <p className="font-semibold text-gray-900">{user?.firstName} {user?.lastName}</p>
          </div>
          <div>
            <span className="text-gray-600">Role:</span>
            <p className="font-semibold text-gray-900 capitalize">{user?.role?.toLowerCase()}</p>
          </div>
          <div>
            <span className="text-gray-600">Email:</span>
            <p className="font-semibold text-gray-900">{user?.email}</p>
          </div>
          <div>
            <span className="text-gray-600">Access Level:</span>
            <p className="font-semibold text-gray-900">
              {user?.role === 'ADMIN'
                ? 'Full Access'
                : user?.role === 'MANAGER'
                  ? 'Operations & Reports'
                  : 'Reports Only'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-2">Available Features:</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>✓ View current inventory status</li>
          <li>✓ Manage stock in/out operations</li>
          <li>✓ Generate reports and metrics</li>
          <li>✓ Track low stock and expiration alerts</li>
          <li>✓ Search for product availability</li>
          {user?.role === 'ADMIN' && <li>✓ Manage products (Admin only)</li>}
        </ul>
      </div>
    </div>
  );
}
