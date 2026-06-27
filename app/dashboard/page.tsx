'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { mockStockIn, mockStockOut, mockProducts } from '@/lib/mock-data';
import { getAllInventory } from '@/lib/services/inventory-service';

export default function DashboardPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate metrics
  const inventory = getAllInventory(mockStockIn, mockStockOut);
  const totalProducts = mockProducts.length;
  const totalStockIn = mockStockIn.reduce((sum, item) => sum + item.quantity, 0);
  const totalStockOut = mockStockOut.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = mockStockIn.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

  const filteredInventory = useMemo(() => {
    if (!searchQuery.trim()) return inventory;
    return inventory.filter(
      (item) =>
        item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [inventory, searchQuery]);

  // Get alerts from filtered inventory
  const lowStockItems = filteredInventory.filter((item) => item.status === 'LOW_STOCK');
  const expiringSoon = filteredInventory.filter((item) => item.status === 'EXPIRING_SOON');
  const outOfStock = filteredInventory.filter((item) => item.status === 'OUT_OF_STOCK');

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="mb-8">
        <input
          type="text"
          placeholder="Search products by name or SKU..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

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

      {/* Alerts Section */}
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Alerts</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{outOfStock.length}</p>
            </div>
            <div className="text-4xl">🚨</div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Low Stock</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{lowStockItems.length}</p>
            </div>
            <div className="text-4xl">⚠️</div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Expiring Soon</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{expiringSoon.length}</p>
            </div>
            <div className="text-4xl">⏰</div>
          </div>
        </div>
      </div>

      {/* Alerts Details */}
      {(outOfStock.length > 0 || lowStockItems.length > 0 || expiringSoon.length > 0) && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Alert Details</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {outOfStock.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                <span className="text-2xl">🚨</span>
                <div>
                  <p className="font-semibold text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">Out of Stock</p>
                </div>
              </div>
            ))}
            {lowStockItems.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-semibold text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">Only {item.quantity} units left</p>
                </div>
              </div>
            ))}
            {expiringSoon.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                <span className="text-2xl">⏰</span>
                <div>
                  <p className="font-semibold text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">Expires {item.expirationDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
