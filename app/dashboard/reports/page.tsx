'use client';

import React, { useState, useMemo } from 'react';
import { mockStockIn, mockStockOut } from '@/lib/mock-data';
import { generateDailyMetrics, generateWeeklyMetrics, getProductMetrics } from '@/lib/services/reports-service';

export default function ReportsPage() {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'product'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedWeekStart, setSelectedWeekStart] = useState(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  // Calculate metrics
  const dailyMetrics = useMemo(() => {
    return generateDailyMetrics(mockStockIn, mockStockOut, new Date(selectedDate));
  }, [selectedDate]);

  const weeklyMetrics = useMemo(() => {
    return generateWeeklyMetrics(mockStockIn, mockStockOut, new Date(selectedWeekStart));
  }, [selectedWeekStart]);

  const productMetrics = useMemo(() => {
    return getProductMetrics(mockStockIn, mockStockOut);
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Reports & Analytics</h1>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setReportType('daily')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            reportType === 'daily'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Daily Report
        </button>
        <button
          onClick={() => setReportType('weekly')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            reportType === 'weekly'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Weekly Report
        </button>
        <button
          onClick={() => setReportType('product')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            reportType === 'product'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Product Report
        </button>
      </div>

      {reportType === 'daily' && (
        <div>
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Daily Metrics</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-6">
                <p className="text-gray-600 text-sm font-medium">Items Purchased</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{dailyMetrics.totalPurchased}</p>
                <p className="text-sm text-gray-600 mt-2">Cost: ${dailyMetrics.totalCostValue.toFixed(2)}</p>
              </div>

              <div className="bg-green-50 rounded-lg p-6">
                <p className="text-gray-600 text-sm font-medium">Items Sold</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{dailyMetrics.totalSold}</p>
                <p className="text-sm text-gray-600 mt-2">Revenue: ${dailyMetrics.totalSoldValue.toFixed(2)}</p>
              </div>

              <div className={`${dailyMetrics.profit >= 0 ? 'bg-green-50' : 'bg-red-50'} rounded-lg p-6`}>
                <p className="text-gray-600 text-sm font-medium">Profit</p>
                <p className={`text-3xl font-bold mt-2 ${dailyMetrics.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${dailyMetrics.profit.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {reportType === 'weekly' && (
        <div>
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Weekly Metrics</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Week Starting</label>
              <input
                type="date"
                value={selectedWeekStart}
                onChange={(e) => setSelectedWeekStart(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium">Total Purchased</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">{weeklyMetrics.totalPurchased}</p>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium">Total Sold</p>
                <p className="text-2xl font-bold text-green-600 mt-2">{weeklyMetrics.totalSold}</p>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium">Revenue</p>
                <p className="text-2xl font-bold text-purple-600 mt-2">
                  ${weeklyMetrics.totalSoldValue.toFixed(0)}
                </p>
              </div>

              <div className={`${weeklyMetrics.profit >= 0 ? 'bg-green-50' : 'bg-red-50'} rounded-lg p-4`}>
                <p className="text-gray-600 text-sm font-medium">Profit</p>
                <p className={`text-2xl font-bold mt-2 ${weeklyMetrics.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${weeklyMetrics.profit.toFixed(0)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Date</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-900">Purchased</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-900">Sold</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Revenue</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Cost</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyMetrics.daily.map((daily) => (
                    <tr key={daily.date.toString()} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 font-medium">
                        {new Date(daily.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600">{daily.totalPurchased}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{daily.totalSold}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${daily.totalSoldValue.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${daily.totalCostValue.toFixed(2)}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${daily.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${daily.profit.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {reportType === 'product' && (
        <div>
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Product Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Product</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-900">Purchased</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-900">Sold</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-900">Remaining</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Cost</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Revenue</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-900">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {productMetrics.map((product) => (
                    <tr key={product.productId} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 font-medium">{product.productName}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{product.totalPurchased}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{product.totalSold}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{product.remaining}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${product.cost.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${product.revenue.toFixed(2)}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${product.revenue - product.cost >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${(product.revenue - product.cost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
