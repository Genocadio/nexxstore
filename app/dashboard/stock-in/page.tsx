'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { mockStockIn, mockProducts, mockBranches } from '@/lib/mock-data';
import { StockInResponse } from '@/lib/types';
import { Button } from '@/components/ui/button';

export default function StockInPage() {
  const { user } = useAuth();
  const [stockRecords, setStockRecords] = useState<StockInResponse[]>(mockStockIn);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    branchId: '',
    quantity: '',
    unitCost: '',
    sellingPrice: '',
    expirationDate: '',
    sourceCompany: '',
    invoiceUrl: '',
    notes: '',
  });

  // Check authorization
  if (user?.role === 'VIEWER') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-xl font-semibold text-gray-900 mb-2">Access Denied</p>
          <p className="text-gray-600">Viewers can only see reports.</p>
        </div>
      </div>
    );
  }

  const handleAddStockIn = (e: React.FormEvent) => {
    e.preventDefault();

    const product = mockProducts.find((p) => p.id === formData.productId);
    const branch = mockBranches.find((b) => b.id === formData.branchId);

    if (!product || !branch) {
      alert('Invalid product or branch');
      return;
    }

    const newRecord: StockInResponse = {
      id: `si${stockRecords.length + 1}`,
      product,
      branch,
      quantity: parseInt(formData.quantity),
      unitCost: parseFloat(formData.unitCost),
      sellingPrice: parseFloat(formData.sellingPrice),
      expirationDate: new Date(formData.expirationDate),
      sourceCompany: formData.sourceCompany,
      invoiceUrl: formData.invoiceUrl,
      notes: formData.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: user!.id,
      updatedBy: user!.id,
    };

    setStockRecords([...stockRecords, newRecord]);
    setFormData({
      productId: '',
      branchId: '',
      quantity: '',
      unitCost: '',
      sellingPrice: '',
      expirationDate: '',
      sourceCompany: '',
      invoiceUrl: '',
      notes: '',
    });
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Stock In</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Stock In'}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Record Stock In</h2>
          <form onSubmit={handleAddStockIn} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a product</option>
                  {mockProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <select
                  value={formData.branchId}
                  onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a branch</option>
                  {mockBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
                <input
                  type="date"
                  value={formData.expirationDate}
                  onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Cost ($)</label>
                <input
                  type="number"
                  value={formData.unitCost}
                  onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price ($)</label>
                <input
                  type="number"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  step="0.01"
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source Company</label>
              <input
                type="text"
                value={formData.sourceCompany}
                onChange={(e) => setFormData({ ...formData, sourceCompany: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Supplier Inc"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice URL</label>
              <input
                type="url"
                value={formData.invoiceUrl}
                onChange={(e) => setFormData({ ...formData, invoiceUrl: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/invoice"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit">Record Stock In</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Product</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Branch</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-900">Qty</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-900">Unit Cost</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Expiration</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Source</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Date</th>
              </tr>
            </thead>
            <tbody>
              {stockRecords.length > 0 ? (
                stockRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{record.product.name}</td>
                    <td className="px-4 py-3 text-gray-600">{record.branch.name}</td>
                    <td className="px-4 py-3 text-center font-semibold text-gray-900">{record.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-600">${record.unitCost.toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(record.expirationDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{record.sourceCompany}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-600">
                    No stock in records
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
