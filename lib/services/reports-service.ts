import { DailyMetrics, WeeklyMetrics } from '@/lib/types';

export const generateDailyMetrics = (
  stockInRecords: any[],
  stockOutRecords: any[],
  date: Date
): DailyMetrics => {
  const dateStr = date.toDateString();

  // Filter records for the date
  const dayStockIn = stockInRecords.filter(
    (r) => new Date(r.createdAt).toDateString() === dateStr
  );
  const dayStockOut = stockOutRecords.filter(
    (r) => new Date(r.createdAt).toDateString() === dateStr
  );

  // Calculate totals
  const totalPurchased = dayStockIn.reduce((sum, r) => sum + r.quantity, 0);
  const totalSold = dayStockOut
    .filter((r) => r.destinationType === 'CUSTOMER')
    .reduce((sum, r) => sum + r.quantity, 0);

  const totalCostValue = dayStockIn.reduce((sum, r) => sum + r.quantity * r.unitCost, 0);
  const totalSoldValue = dayStockOut
    .filter((r) => r.destinationType === 'CUSTOMER')
    .reduce((sum, r) => sum + r.quantity * r.product.sellingPrice, 0);

  const totalItemsDispatched = dayStockOut.reduce((sum, r) => sum + r.quantity, 0);

  return {
    date: new Date(dateStr),
    totalSold,
    totalPurchased,
    totalSoldValue,
    totalCostValue,
    profit: totalSoldValue - totalCostValue,
    itemsCount: totalItemsDispatched,
  };
};

export const generateWeeklyMetrics = (
  stockInRecords: any[],
  stockOutRecords: any[],
  weekStartDate: Date
): WeeklyMetrics => {
  const daily: DailyMetrics[] = [];
  let totalSold = 0;
  let totalPurchased = 0;
  let totalSoldValue = 0;
  let totalCostValue = 0;

  // Generate metrics for 7 days
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStartDate);
    date.setDate(date.getDate() + i);
    const metrics = generateDailyMetrics(stockInRecords, stockOutRecords, date);
    daily.push(metrics);

    totalSold += metrics.totalSold;
    totalPurchased += metrics.totalPurchased;
    totalSoldValue += metrics.totalSoldValue;
    totalCostValue += metrics.totalCostValue;
  }

  return {
    startDate: new Date(weekStartDate),
    endDate: new Date(weekStartDate.getTime() + 6 * 24 * 60 * 60 * 1000),
    daily,
    totalSold,
    totalPurchased,
    totalSoldValue,
    totalCostValue,
    profit: totalSoldValue - totalCostValue,
  };
};

export const getMonthlySalesData = (
  stockOutRecords: any[],
  month: number,
  year: number
): { day: number; sales: number }[] => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const data: { day: number; sales: number }[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const sales = stockOutRecords
      .filter((r) => {
        const recordDate = new Date(r.createdAt);
        return (
          recordDate.getDate() === day &&
          recordDate.getMonth() === month &&
          recordDate.getFullYear() === year &&
          r.destinationType === 'CUSTOMER'
        );
      })
      .reduce((sum, r) => sum + r.quantity, 0);

    data.push({ day, sales });
  }

  return data;
};

export const getProductMetrics = (
  stockInRecords: any[],
  stockOutRecords: any[]
): any[] => {
  const productMetrics: Record<
    string,
    {
      productId: string;
      productName: string;
      totalPurchased: number;
      totalSold: number;
      remaining: number;
      revenue: number;
      cost: number;
    }
  > = {};

  // Calculate purchases
  stockInRecords.forEach((record) => {
    const key = record.product.id;
    if (!productMetrics[key]) {
      productMetrics[key] = {
        productId: record.product.id,
        productName: record.product.name,
        totalPurchased: 0,
        totalSold: 0,
        remaining: 0,
        revenue: 0,
        cost: 0,
      };
    }
    productMetrics[key].totalPurchased += record.quantity;
    productMetrics[key].remaining += record.quantity;
    productMetrics[key].cost += record.quantity * record.unitCost;
  });

  // Calculate sales
  stockOutRecords.forEach((record) => {
    const key = record.product.id;
    if (!productMetrics[key]) {
      productMetrics[key] = {
        productId: record.product.id,
        productName: record.product.name,
        totalPurchased: 0,
        totalSold: 0,
        remaining: 0,
        revenue: 0,
        cost: 0,
      };
    }

    if (record.destinationType === 'CUSTOMER') {
      productMetrics[key].totalSold += record.quantity;
      productMetrics[key].revenue +=
        record.quantity * record.product.averageSellingPrice;
    }

    productMetrics[key].remaining -= record.quantity;
  });

  return Object.values(productMetrics).sort(
    (a, b) => b.totalSold - a.totalSold
  );
};
