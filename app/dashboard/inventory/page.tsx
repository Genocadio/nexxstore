'use client';

import React, { useState, useMemo } from 'react';
import { mockStockIn, mockStockOut } from '@/lib/mock-data';
import { getAllInventory } from '@/lib/services/inventory-service';
import { CurrentInventory, InventoryStatus } from '@/lib/types';

const statusColors: Record<InventoryStatus, string> = {
  IN_STOCK: 'bg-green-100 text-green-800',
  LOW_STOCK: 'bg-yellow-100 text-yellow-800',
  OUT_OF_STOCK: 'bg-red-100 text-red-800',
  EXPIRING_SOON: 'bg-orange-100 text-orange-800',
};

const statusLabels: Record<InventoryStatus, string> = {
  IN_STOCK: 'In Stock',
  LOW_STOCK: 'Low Stock',
  OUT_OF_STOCK: 'Out of Stock',
  EXPIRING_SOON: 'Expiring Soon',
};

export default function InventoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<InventoryStatus | 'ALL'>('ALL');

  const inventory = useMemo(() => {
    return getAllInventory(mockStockIn, mockStockOut);
  }, []);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.product.sku.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [inventory, searchQuery, selectedStatus]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Inventory Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Total Items</p>
          <p className="text-2xl font-bold text-gray-900">{inventory.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">In Stock</p>
          <p className="text-2xl font-bold text-green-600">{inventory.filter((i) => i.status === 'IN_STOCK').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Low Stock</p>
          <p className="text-2xl font-bold text-yellow-600">{inventory.filter((i) => i.status === 'LOW_STOCK').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">{inventory.filter((i) => i.status === 'OUT_OF_STOCK').length}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as InventoryStatus | 'ALL')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="EXPIRING_SOON">Expiring Soon</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Product</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">SKU</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Branch</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-900">Quantity</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-900">Unit Cost</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-900">Total Value</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Expiration</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length > 0 ? (
                filteredInventory.map((item) => (
                  <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.product.name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.product.sku}</td>
                    <td className="px-4 py-3 text-gray-600">{item.branch.name}</td>
                    <td className="px-4 py-3 text-center font-semibold text-gray-900">{item.totalQuantity}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[item.status]}`}>
                        {statusLabels[item.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">${item.averageUnitCost.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">${item.totalValue.toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.lastExpirationDate
                        ? new Date(item.lastExpirationDate).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-600">
                    No inventory items found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
