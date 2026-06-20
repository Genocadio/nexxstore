'use client';

import React, { useMemo } from 'react';
import { mockStockIn, mockStockOut } from '@/lib/mock-data';
import { getAllInventory, getInventoryAlerts } from '@/lib/services/inventory-service';
import { CurrentInventory, InventoryStatus } from '@/lib/types';

const alertPriority: Record<InventoryStatus, number> = {
  OUT_OF_STOCK: 1,
  EXPIRING_SOON: 2,
  LOW_STOCK: 3,
  IN_STOCK: 4,
};

const alertColors: Record<InventoryStatus, string> = {
  OUT_OF_STOCK: 'bg-red-100 border-red-300 text-red-800',
  LOW_STOCK: 'bg-yellow-100 border-yellow-300 text-yellow-800',
  EXPIRING_SOON: 'bg-orange-100 border-orange-300 text-orange-800',
  IN_STOCK: 'bg-green-100 border-green-300 text-green-800',
};

const alertIcons: Record<InventoryStatus, string> = {
  OUT_OF_STOCK: '🔴',
  LOW_STOCK: '🟡',
  EXPIRING_SOON: '⚠️',
  IN_STOCK: '🟢',
};

export default function AlertsPage() {
  const alerts = useMemo(() => {
    const allInventory = getAllInventory(mockStockIn, mockStockOut);
    const alertItems = allInventory.filter((item) => item.status !== 'IN_STOCK');
    return alertItems.sort((a, b) => alertPriority[a.status] - alertPriority[b.status]);
  }, []);

  const inventory = useMemo(() => {
    return getAllInventory(mockStockIn, mockStockOut);
  }, []);

  const outOfStock = inventory.filter((i) => i.status === 'OUT_OF_STOCK');
  const expiringSoon = inventory.filter((i) => i.status === 'EXPIRING_SOON');
  const lowStock = inventory.filter((i) => i.status === 'LOW_STOCK');

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Alerts & Notifications</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{outOfStock.length}</p>
            </div>
            <div className="text-4xl">🔴</div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Expiring Soon</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{expiringSoon.length}</p>
            </div>
            <div className="text-4xl">⚠️</div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Low Stock</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{lowStock.length}</p>
            </div>
            <div className="text-4xl">🟡</div>
          </div>
        </div>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className={`border-l-4 rounded-lg p-6 ${alertColors[alert.status]}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="text-2xl">{alertIcons[alert.status]}</div>
                  <div>
                    <h3 className="font-semibold mb-1">{alert.product.name}</h3>
                    <p className="text-sm mb-2">SKU: {alert.product.sku}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Quantity:</span> {alert.totalQuantity}
                      </div>
                      <div>
                        <span className="font-medium">Branch:</span> {alert.branch.name}
                      </div>
                      <div>
                        <span className="font-medium">Unit Cost:</span> ${alert.averageUnitCost.toFixed(2)}
                      </div>
                      {alert.lastExpirationDate && (
                        <div>
                          <span className="font-medium">Expires:</span>{' '}
                          {new Date(alert.lastExpirationDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium inline-block`}>
                    {alert.status === 'OUT_OF_STOCK'
                      ? 'Critical'
                      : alert.status === 'EXPIRING_SOON'
                        ? 'Soon'
                        : alert.status === 'LOW_STOCK'
                          ? 'Warning'
                          : 'Normal'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <p className="text-green-800 text-lg font-semibold mb-2">All systems normal!</p>
          <p className="text-green-700">No inventory alerts at this time.</p>
        </div>
      )}

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Alert Guidelines</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <span className="font-semibold">🔴 Out of Stock:</span> Product has zero quantity available
          </li>
          <li className="flex items-center gap-2">
            <span className="font-semibold">⚠️ Expiring Soon:</span> Product expires within 30 days
          </li>
          <li className="flex items-center gap-2">
            <span className="font-semibold">🟡 Low Stock:</span> Product quantity is below 10 units
          </li>
          <li className="flex items-center gap-2">
            <span className="font-semibold">🟢 In Stock:</span> Product is available and not expiring soon
          </li>
        </ul>
      </div>
    </div>
  );
}
