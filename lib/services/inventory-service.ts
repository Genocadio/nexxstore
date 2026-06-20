import { CurrentInventory, InventoryStatus, ProductOutput, BranchOutputDTO } from '@/lib/types';
import { mockStockIn, mockStockOut, mockProducts, mockBranches } from '@/lib/mock-data';

// Calculate current inventory for a product in a branch
export const calculateInventoryStatus = (
  productId: string,
  branchId: string,
  stockInRecords: any[],
  stockOutRecords: any[]
): CurrentInventory | null => {
  const product = mockProducts.find((p) => p.id === productId);
  const branch = mockBranches.find((b) => b.id === branchId);

  if (!product || !branch) return null;

  // Calculate total quantity
  const stockInQuantity = stockInRecords
    .filter((s) => s.product.id === productId && s.branch.id === branchId)
    .reduce((sum, s) => sum + s.quantity, 0);

  const stockOutQuantity = stockOutRecords
    .filter((s) => s.product.id === productId && s.branch.id === branchId)
    .reduce((sum, s) => sum + s.quantity, 0);

  const totalQuantity = stockInQuantity - stockOutQuantity;

  // Calculate costs and prices
  const relevantStockIn = stockInRecords.filter(
    (s) => s.product.id === productId && s.branch.id === branchId
  );

  const totalCost = relevantStockIn.reduce((sum, s) => sum + s.quantity * s.unitCost, 0);
  const averageUnitCost = relevantStockIn.length > 0 ? totalCost / stockInQuantity : 0;

  const totalSellingValue = relevantStockIn.reduce(
    (sum, s) => sum + s.quantity * s.sellingPrice,
    0
  );
  const averageSellingPrice = relevantStockIn.length > 0 ? totalSellingValue / stockInQuantity : 0;

  // Get last expiration date
  const expirationDates = relevantStockIn
    .map((s) => new Date(s.expirationDate))
    .sort((a, b) => a.getTime() - b.getTime());
  const lastExpirationDate = expirationDates.length > 0 ? expirationDates[0] : undefined;

  // Determine inventory status
  let status: InventoryStatus = 'IN_STOCK';
  const today = new Date();

  if (totalQuantity <= 0) {
    status = 'OUT_OF_STOCK';
  } else if (lastExpirationDate && lastExpirationDate.getTime() - today.getTime() < 30 * 24 * 60 * 60 * 1000) {
    // Less than 30 days to expiration
    status = 'EXPIRING_SOON';
  } else if (totalQuantity < 10) {
    status = 'LOW_STOCK';
  }

  return {
    id: `inv-${productId}-${branchId}`,
    product,
    branch,
    totalQuantity,
    status,
    lastExpirationDate,
    totalValue: totalCost,
    averageUnitCost,
    averageSellingPrice,
    soldToday: stockOutRecords
      .filter(
        (s) =>
          s.product.id === productId &&
          s.branch.id === branchId &&
          new Date(s.createdAt).toDateString() === today.toDateString()
      )
      .reduce((sum, s) => sum + s.quantity, 0),
    purchasedToday: stockInRecords
      .filter(
        (s) =>
          s.product.id === productId &&
          s.branch.id === branchId &&
          new Date(s.createdAt).toDateString() === today.toDateString()
      )
      .reduce((sum, s) => sum + s.quantity, 0),
  };
};

// Get all inventory items
export const getAllInventory = (
  stockInRecords: any[],
  stockOutRecords: any[]
): CurrentInventory[] => {
  const inventory: CurrentInventory[] = [];
  const productBranchPairs = new Set<string>();

  // Collect all product-branch combinations
  stockInRecords.forEach((record) => {
    productBranchPairs.add(`${record.product.id}-${record.branch.id}`);
  });

  stockOutRecords.forEach((record) => {
    productBranchPairs.add(`${record.product.id}-${record.branch.id}`);
  });

  // Calculate inventory for each combination
  productBranchPairs.forEach((pair) => {
    const [productId, branchId] = pair.split('-');
    const inv = calculateInventoryStatus(productId, branchId, stockInRecords, stockOutRecords);
    if (inv) inventory.push(inv);
  });

  return inventory;
};

// Get inventory items with status alerts
export const getInventoryAlerts = (
  stockInRecords: any[],
  stockOutRecords: any[]
): CurrentInventory[] => {
  const inventory = getAllInventory(stockInRecords, stockOutRecords);
  return inventory.filter((item) => item.status !== 'IN_STOCK');
};

// Search inventory by product name or SKU
export const searchInventory = (
  query: string,
  stockInRecords: any[],
  stockOutRecords: any[]
): CurrentInventory[] => {
  const inventory = getAllInventory(stockInRecords, stockOutRecords);
  const lowerQuery = query.toLowerCase();

  return inventory.filter(
    (item) =>
      item.product.name.toLowerCase().includes(lowerQuery) ||
      item.product.sku.toLowerCase().includes(lowerQuery) ||
      item.product.category.toLowerCase().includes(lowerQuery)
  );
};
