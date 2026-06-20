'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { mockStockOut, mockProducts, mockBranches } from '@/lib/mock-data';
import { StockOutResponse, DestinationType } from '@/lib/types';
import { Button } from '@/components/ui/button';

const destinationTypes: DestinationType[] = ['COMPANY', 'CUSTOMER', 'INTERNAL', 'DISPOSAL', 'DAMAGE'];

export default function StockOutPage() {
  const { user } = useAuth();
  const [stockRecords, setStockRecords] = useState<StockOutResponse[]>(mockStockOut);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    branchId: '',
    quantity: '',
    destinationType: '' as DestinationType | '',
    destinationName: '',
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

  const handleAddStockOut = (e: React.FormEvent) => {
    e.preventDefault();

    const product = mockProducts.find((p) => p.id === formData.productId);
    const branch = mockBranches.find((b) => b.id === formData.branchId);

    if (!product || !branch) {
      alert('Invalid product or branch');
      return;
    }

    const newRecord: StockOutResponse = {
      id: `so${stockRecords.length + 1}`,
      product,
      branch,
      quantity: parseInt(formData.quantity),
      destinationType: formData.destinationType as DestinationType,
      destinationName: formData.destinationName,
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
      destinationType: '',
      destinationName: '',
      notes: '',
    });
    setShowForm(false);
  };

  const destinationTypeLabels: Record<DestinationType, string> = {
    COMPANY: 'Company Transfer',
    CUSTOMER: 'Customer Sale',
    INTERNAL: 'Internal Use',
    DISPOSAL: 'Disposal',
    DAMAGE: 'Damage',
  };

  const destinationTypeColors: Record<DestinationType, string> = {
    COMPANY: 'bg-blue-100 text-blue-800',
    CUSTOMER: 'bg-green-100 text-green-800',
    INTERNAL: 'bg-yellow-100 text-yellow-800',
    DISPOSAL: 'bg-red-100 text-red-800',
    DAMAGE: 'bg-orange-100 text-orange-800',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Stock Out</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Stock Out'}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Record Stock Out</h2>
          <form onSubmit={handleAddStockOut} className="space-y-4">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination Type</label>
                <select
                  value={formData.destinationType}
                  onChange={(e) => setFormData({ ...formData, destinationType: e.target.value as DestinationType })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select destination</option>
                  {destinationTypes.map((type) => (
                    <option key={type} value={type}>
                      {destinationTypeLabels[type]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination Name</label>
              <input
                type="text"
                value={formData.destinationName}
                onChange={(e) => setFormData({ ...formData, destinationName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Customer Name or Company Name"
                required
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
              <Button type="submit">Record Stock Out</Button>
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
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Destination</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-900">Destination Name</th>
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
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${destinationTypeColors[record.destinationType]}`}>
                        {destinationTypeLabels[record.destinationType]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{record.destinationName}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-600">
                    No stock out records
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
