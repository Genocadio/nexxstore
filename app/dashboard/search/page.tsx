'use client';

import React, { useState, useMemo } from 'react';
import { mockStockIn, mockStockOut, mockBranches } from '@/lib/mock-data';
import { getAllInventory } from '@/lib/services/inventory-service';
import { CurrentInventory } from '@/lib/types';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');

  const inventory = useMemo(() => {
    return getAllInventory(mockStockIn, mockStockOut);
  }, []);

  const results = useMemo(() => {
    let filtered = inventory;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.product.name.toLowerCase().includes(query) ||
          item.product.sku.toLowerCase().includes(query) ||
          item.product.category.toLowerCase().includes(query) ||
          item.product.description.toLowerCase().includes(query)
      );
    }

    // Filter by branch
    if (selectedBranch !== 'ALL') {
      filtered = filtered.filter((item) => item.branch.id === selectedBranch);
    }

    return filtered.sort((a, b) => {
      // Sort by name
      return a.product.name.localeCompare(b.product.name);
    });
  }, [inventory, searchQuery, selectedBranch]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Product Search</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
            <input
              type="text"
              placeholder="Search by name, SKU, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Branch</label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Branches</option>
              {mockBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {results.length > 0 ? (
          results.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900">{item.product.name}</h3>
                <p className="text-sm text-gray-600">SKU: {item.product.sku}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 font-medium">Quantity</span>
                    <p className="text-2xl font-bold text-gray-900">{item.totalQuantity}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 font-medium">Branch</span>
                    <p className="font-semibold text-gray-900">{item.branch.name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 font-medium">Status</span>
                    <div className="mt-1">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          item.status === 'IN_STOCK'
                            ? 'bg-green-100 text-green-800'
                            : item.status === 'LOW_STOCK'
                              ? 'bg-yellow-100 text-yellow-800'
                              : item.status === 'OUT_OF_STOCK'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {item.status === 'IN_STOCK'
                          ? 'In Stock'
                          : item.status === 'LOW_STOCK'
                            ? 'Low Stock'
                            : item.status === 'OUT_OF_STOCK'
                              ? 'Out of Stock'
                              : 'Expiring Soon'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Unit Cost:</span>
                  <span className="font-medium text-gray-900">${item.averageUnitCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Selling Price:</span>
                  <span className="font-medium text-gray-900">${item.averageSellingPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Value:</span>
                  <span className="font-semibold text-gray-900">${item.totalValue.toFixed(2)}</span>
                </div>
                {item.lastExpirationDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expires:</span>
                    <span className="font-medium text-gray-900">
                      {new Date(item.lastExpirationDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 rounded-lg p-3 text-sm">
                <p className="text-gray-700">
                  <span className="font-medium">Sold Today:</span> {item.soldToday} units |{' '}
                  <span className="font-medium">Purchased Today:</span> {item.purchasedToday} units
                </p>
              </div>

              <div className="mt-4">
                <p className="text-xs text-gray-600">
                  Category: <span className="font-semibold text-gray-900">{item.product.category}</span>
                </p>
                {item.product.description && (
                  <p className="text-sm text-gray-700 mt-2">{item.product.description}</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-600 mb-2">No products found</p>
            <p className="text-sm text-gray-500">Try adjusting your search criteria</p>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
          <span className="font-semibold">Search Results:</span> Found {results.length} product
          {results.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
