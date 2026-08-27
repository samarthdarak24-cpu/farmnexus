/**
 * FPO Routes — works with the existing Prisma schema (User, FarmerProfile,
 * ProduceListing, Order, Payment, Notification, Crop models).
 *
 * FPO identification: Any user with role === 'FPO'.
 * "Member farmers" are stored as a JSON list in the FPO's User.metadata field.
 * Inventory is derived from ProduceListing rows tagged with fpoId.
 */

import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// ── helpers ─────────────────────────────────────────────────────────────────

function ok(data: unknown, message?: string) {
  return { success: true, data, message, timestamp: new Date().toISOString() };
}

function fail(message: string, errorCode?: string) {
  return { success: false, message, errorCode, timestamp: new Date().toISOString() };
}

function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// ── auth guard ───────────────────────────────────────────────────────────────
router.use(authMiddleware);
router.use((req: Request, res: Response, next: NextFunction) => {
  if (req.userRole !== 'FPO') {
    return res.status(403).json(fail('FPO access required', 'FORBIDDEN'));
  }
  next();
});

// ── GET /api/fpo/profile ──────────────────────────────────────────────────────
router.get('/profile', asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user) return res.status(404).json(fail('User not found', 'NOT_FOUND'));
  const { password: _p, ...safe } = user as any;
  res.json(ok(safe));
}));

// ── PUT /api/fpo/profile ──────────────────────────────────────────────────────
router.put('/profile', asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId! },
    data: { name, phone },
    select: { id: true, name: true, email: true, phone: true, role: true },
  });
  res.json(ok(user, 'Profile updated'));
}));

// ── GET /api/fpo/farmers ──────────────────────────────────────────────────────
// Returns all farmers who have active produce listings tagged with this FPO's userId,
// plus any farmers stored in the FPO's metadata.memberFarmerIds array.
router.get('/farmers', asyncHandler(async (req, res) => {
  // 1. Farmers whose produce listings have fpoId = this user id
  const listings = await prisma.produceListing.findMany({
    where: { fpoId: req.userId! },
    select: { farmerId: true },
    distinct: ['farmerId'],
  });
  const farmerIds = listings.map((l) => l.farmerId);

  // 2. Also fetch any explicitly added farmer IDs stored in user metadata
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  let extraIds: string[] = [];
  try {
    const meta = JSON.parse((user as any)?.language || '{}');  // re-using language field as metadata store (safe fallback)
    if (Array.isArray(meta?.memberFarmerIds)) extraIds = meta.memberFarmerIds;
  } catch { /* ignore */ }

  const allIds = Array.from(new Set([...farmerIds, ...extraIds]));

  const farmers = await prisma.farmerProfile.findMany({
    where: { id: { in: allIds } },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      listings: {
        where: { status: 'ACTIVE' },
        select: { id: true, cropName: true, availableQuantity: true, qualityGrade: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result = farmers.map((f) => ({
    id: f.id,
    user: f.user,
    village: f.village,
    district: f.district,
    state: f.state,
    joinDate: f.createdAt,
    produce: f.listings,
    quality: f.verificationStatus,
    status: f.verificationStatus === 'VERIFIED' ? 'Active' : 'Pending',
    totalQuantity: f.listings.reduce((s, l) => s + (l.availableQuantity || 0), 0),
    landArea: `${f.totalLandArea} ${f.landUnit}`,
  }));

  res.json(ok({ farmers: result, total: result.length }));
}));

// ── POST /api/fpo/farmers ─────────────────────────────────────────────────────
// Add a farmer by their farmerId code (the unique string like 'F1234')
router.post('/farmers', asyncHandler(async (req, res) => {
  const { farmerCode } = req.body;
  if (!farmerCode) return res.status(400).json(fail('Farmer code required', 'VALIDATION_ERROR'));

  // Find by farmerId field
  const farmerProfile = await prisma.farmerProfile.findFirst({
    where: {
      OR: [
        { farmerId: farmerCode },
        { id: farmerCode },
      ],
    },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  if (!farmerProfile) return res.status(404).json(fail('Farmer not found', 'NOT_FOUND'));

  // Store in FPO user's language field as JSON metadata (reusing field as lightweight metadata)
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  let meta: any = {};
  try { meta = JSON.parse((user as any)?.language === 'en' ? '{}' : ((user as any)?.language || '{}')); } catch { /* */ }
  if (!Array.isArray(meta.memberFarmerIds)) meta.memberFarmerIds = [];

  if (!meta.memberFarmerIds.includes(farmerProfile.id)) {
    meta.memberFarmerIds.push(farmerProfile.id);
    await prisma.user.update({ where: { id: req.userId! }, data: { language: JSON.stringify(meta) } });
  }

  // Also tag any existing active listings from this farmer with this FPO
  await prisma.produceListing.updateMany({
    where: { farmerId: farmerProfile.id, fpoId: null },
    data: { fpoId: req.userId! },
  });

  // Notify farmer
  try {
    await prisma.notification.create({
      data: {
        userId: farmerProfile.userId,
        title: 'Added to FPO',
        message: `You have been added to an FPO network.`,
        type: 'SYSTEM',
      },
    });
  } catch { /* ignore notification failure */ }

  res.status(201).json(ok({ farmer: farmerProfile }, 'Farmer added to FPO'));
}));

// ── DELETE /api/fpo/farmers/:farmerId ─────────────────────────────────────────
router.delete('/farmers/:farmerId', asyncHandler(async (req, res) => {
  const { farmerId } = req.params;

  // Remove from metadata
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  let meta: any = {};
  try { meta = JSON.parse((user as any)?.language === 'en' ? '{}' : ((user as any)?.language || '{}')); } catch { /* */ }
  if (Array.isArray(meta.memberFarmerIds)) {
    meta.memberFarmerIds = meta.memberFarmerIds.filter((id: string) => id !== farmerId);
    await prisma.user.update({ where: { id: req.userId! }, data: { language: JSON.stringify(meta) } });
  }

  // Untag produce listings
  await prisma.produceListing.updateMany({
    where: { farmerId, fpoId: req.userId! },
    data: { fpoId: null },
  });

  res.json(ok(null, 'Farmer removed from FPO'));
}));

// ── GET /api/fpo/inventory ────────────────────────────────────────────────────
// Returns aggregated inventory from all produce listings tagged with this FPO
router.get('/inventory', asyncHandler(async (req, res) => {
  const listings = await prisma.produceListing.findMany({
    where: { fpoId: req.userId! },
    include: { crop: true },
    orderBy: { cropName: 'asc' },
  });

  // Group by cropName
  const map = new Map<string, any>();
  for (const l of listings) {
    const key = l.cropName;
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        cropName: l.cropName,
        cropId: l.cropId,
        available: 0,
        reserved: 0,
        avgGrade: l.qualityGrade,
        pricePerKg: +(l.expectedPrice / 100).toFixed(2),
        listings: [],
      });
    }
    const entry = map.get(key)!;
    if (l.status === 'ACTIVE') entry.available += l.availableQuantity;
    if (l.status === 'RESERVED') entry.reserved += l.availableQuantity;
    entry.listings.push({ id: l.id, status: l.status, qty: l.availableQuantity });
  }

  const inventory = Array.from(map.values());
  res.json(ok({ inventory, total: inventory.length }));
}));

// ── GET /api/fpo/aggregation ──────────────────────────────────────────────────
// Aggregation "batches" = grouped produce listings by crop+qualityGrade
router.get('/aggregation', asyncHandler(async (req, res) => {
  const listings = await prisma.produceListing.findMany({
    where: { fpoId: req.userId! },
    include: { farmer: { include: { user: { select: { name: true } } } } },
    orderBy: { createdAt: 'desc' },
  });

  // Group into pseudo-batches
  const batchMap = new Map<string, any>();
  for (const l of listings) {
    const key = `${l.cropName}-${l.qualityGrade}`;
    if (!batchMap.has(key)) {
      batchMap.set(key, {
        id: `BATCH-${l.cropName.toUpperCase().slice(0, 3)}-${l.qualityGrade}`,
        cropName: l.cropName,
        cropId: l.cropId,
        qualityGrade: l.qualityGrade,
        status: l.status === 'ACTIVE' ? 'READY_FOR_SALE' : 'PROCESSING',
        totalQuantity: 0,
        items: [],
      });
    }
    const batch = batchMap.get(key)!;
    batch.totalQuantity += l.availableQuantity;
    batch.items.push({
      id: l.id,
      farmerId: l.farmerId,
      farmerName: l.farmer?.user?.name || l.farmerId,
      produceId: l.id,
      quantity: l.availableQuantity,
      qualityGrade: l.qualityGrade,
      pricePerKg: +(l.expectedPrice / 100).toFixed(2),
    });
  }

  const batches = Array.from(batchMap.values());
  res.json(ok({ batches, total: batches.length }));
}));

// ── POST /api/fpo/aggregation ─────────────────────────────────────────────────
// Create a new aggregation batch = a draft ProduceListing for the FPO
router.post('/aggregation', asyncHandler(async (req, res) => {
  const { cropId, cropName } = req.body;
  if (!cropId || !cropName) return res.status(400).json(fail('cropId and cropName required', 'VALIDATION_ERROR'));

  // Ensure crop exists
  let crop = await prisma.crop.findUnique({ where: { id: cropId } });
  if (!crop) {
    crop = await prisma.crop.upsert({
      where: { name: cropName },
      create: { id: cropId, name: cropName, category: 'General', unit: 'kg' },
      update: {},
    });
  }

  // Create a placeholder listing representing this batch
  const batch = await prisma.produceListing.create({
    data: {
      farmerId: req.userId!,  // FPO user acting as aggregator
      fpoId: req.userId!,
      cropId: crop.id,
      cropName,
      quantity: 0,
      availableQuantity: 0,
      expectedPrice: 0,
      qualityGrade: 'PENDING',
      status: 'DRAFT',
      location: 'FPO Collection Center',
      images: '[]',
    },
  });

  res.status(201).json(ok({
    id: batch.id,
    cropName,
    cropId: crop.id,
    status: 'OPEN',
    totalQuantity: 0,
    items: [],
  }, 'Aggregation batch created'));
}));

// ── POST /api/fpo/aggregation/:batchId/items ──────────────────────────────────
router.post('/aggregation/:batchId/items', asyncHandler(async (req, res) => {
  const { batchId } = req.params;
  const { farmerId, quantity, qualityGrade, pricePerKg } = req.body;

  if (!farmerId || !quantity) return res.status(400).json(fail('farmerId and quantity required', 'VALIDATION_ERROR'));

  // Find the batch listing
  const batch = await prisma.produceListing.findFirst({ where: { id: batchId, fpoId: req.userId! } });
  if (!batch) return res.status(404).json(fail('Batch not found', 'NOT_FOUND'));

  // Verify farmer exists
  const farmer = await prisma.farmerProfile.findFirst({
    where: { OR: [{ id: farmerId }, { farmerId }] },
    include: { user: { select: { name: true } } },
  });
  if (!farmer) return res.status(404).json(fail('Farmer not found', 'NOT_FOUND'));

  // Update batch total quantity and grade
  const newQty = batch.availableQuantity + quantity;
  await prisma.produceListing.update({
    where: { id: batchId },
    data: {
      availableQuantity: newQty,
      quantity: newQty,
      qualityGrade: qualityGrade || batch.qualityGrade,
      expectedPrice: pricePerKg ? pricePerKg * 100 : batch.expectedPrice,
      status: 'ACTIVE',
    },
  });

  // Create an individual listing for this farmer's contribution tagged to the batch/FPO
  const item = await prisma.produceListing.create({
    data: {
      farmerId: farmer.id,
      fpoId: req.userId!,
      cropId: batch.cropId,
      cropName: batch.cropName,
      quantity,
      availableQuantity: quantity,
      expectedPrice: pricePerKg ? pricePerKg * 100 : 2500,
      qualityGrade: qualityGrade || 'A',
      status: 'ACTIVE',
      location: farmer.village + ', ' + farmer.district,
      images: '[]',
    },
  });

  res.status(201).json(ok({
    id: item.id,
    farmerId: farmer.id,
    farmerName: farmer.user.name,
    quantity,
    qualityGrade: qualityGrade || 'A',
    pricePerKg,
  }, 'Item added to batch'));
}));

// ── PUT /api/fpo/aggregation/:batchId/status ──────────────────────────────────
router.put('/aggregation/:batchId/status', asyncHandler(async (req, res) => {
  const { batchId } = req.params;
  const { status, qualityGrade } = req.body;

  const statusMap: Record<string, string> = {
    PROCESSING: 'ACTIVE',
    READY_FOR_SALE: 'ACTIVE',
    CLOSED: 'SOLD_OUT',
    OPEN: 'DRAFT',
    GRADED: 'ACTIVE',
  };

  const listing = await prisma.produceListing.findFirst({ where: { id: batchId, fpoId: req.userId! } });
  if (!listing) return res.status(404).json(fail('Batch not found', 'NOT_FOUND'));

  const updated = await prisma.produceListing.update({
    where: { id: batchId },
    data: {
      status: (statusMap[status] as any) || 'ACTIVE',
      qualityGrade: qualityGrade || listing.qualityGrade,
    },
  });

  res.json(ok({ id: updated.id, status, qualityGrade: updated.qualityGrade }, `Batch ${status.toLowerCase()}`));
}));

// ── GET /api/fpo/orders ───────────────────────────────────────────────────────
// FPO orders = orders on listings tagged with this FPO
router.get('/orders', asyncHandler(async (req, res) => {
  const { status, page = '1', limit = '20' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  // Get all listing IDs tagged to this FPO
  const fpoListings = await prisma.produceListing.findMany({
    where: { fpoId: req.userId! },
    select: { id: true },
  });
  const listingIds = fpoListings.map((l) => l.id);

  if (listingIds.length === 0) {
    return res.json(ok({ orders: [], total: 0, page: 1, limit: Number(limit) }));
  }

  const where: any = { items: { some: { listingId: { in: listingIds } } } };
  if (status) where.status = String(status);

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { listing: { select: { cropName: true, qualityGrade: true } } } },
        buyer: { select: { id: true, companyName: true, email: true, phone: true } },
        payment: true,
        timeline: { orderBy: { createdAt: 'asc' } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  // Shape buyer name for frontend
  const shaped = orders.map((o) => ({
    ...o,
    buyer: { ...o.buyer, name: (o.buyer as any).companyName },
  }));

  res.json(ok({ orders: shaped, total, page: Number(page), limit: Number(limit) }));
}));

// ── GET /api/fpo/orders/:id ───────────────────────────────────────────────────
router.get('/orders/:id', asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: {
      items: { include: { listing: true, crop: true } },
      buyer: true,
      timeline: { orderBy: { createdAt: 'asc' } },
      payment: true,
    },
  });
  if (!order) return res.status(404).json(fail('Order not found', 'NOT_FOUND'));
  res.json(ok(order));
}));

// ── POST /api/fpo/orders/:id/accept ──────────────────────────────────────────
router.post('/orders/:id/accept', asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order) return res.status(404).json(fail('Order not found', 'NOT_FOUND'));
  if (order.status !== 'PENDING') return res.status(400).json(fail('Cannot accept in current status', 'INVALID_STATUS'));

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { status: 'CONFIRMED' },
    include: { items: true, buyer: true, payment: true },
  });
  await prisma.orderTimeline.create({ data: { orderId: order.id, status: 'CONFIRMED', note: 'FPO accepted order' } });
  try {
    await prisma.notification.create({
      data: { userId: order.buyerId, title: 'Order Accepted', message: `Your order ${order.orderNumber} has been accepted.`, type: 'ORDER', orderId: order.id },
    });
  } catch { /* ignore */ }

  res.json(ok(updated, 'Order accepted'));
}));

// ── POST /api/fpo/orders/:id/reject ──────────────────────────────────────────
router.post('/orders/:id/reject', asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order) return res.status(404).json(fail('Order not found', 'NOT_FOUND'));
  if (order.status !== 'PENDING') return res.status(400).json(fail('Cannot reject in current status', 'INVALID_STATUS'));

  await prisma.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
  await prisma.orderTimeline.create({ data: { orderId: order.id, status: 'CANCELLED', note: req.body.note || 'Rejected by FPO' } });
  res.json(ok(null, 'Order rejected'));
}));

// ── POST /api/fpo/orders/:id/ship ────────────────────────────────────────────
router.post('/orders/:id/ship', asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order) return res.status(404).json(fail('Order not found', 'NOT_FOUND'));

  const shippable = ['CONFIRMED', 'PROCESSING', 'READY_FOR_DISPATCH'];
  if (!shippable.includes(order.status)) return res.status(400).json(fail('Cannot ship in current status', 'INVALID_STATUS'));

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { status: 'SHIPPED' },
    include: { items: true, buyer: true },
  });
  await prisma.orderTimeline.create({ data: { orderId: order.id, status: 'SHIPPED', note: 'Order shipped by FPO' } });
  try {
    await prisma.notification.create({
      data: { userId: order.buyerId, title: 'Order Shipped', message: `Order ${order.orderNumber} has been shipped.`, type: 'ORDER', orderId: order.id },
    });
  } catch { /* ignore */ }

  res.json(ok(updated, 'Order shipped'));
}));

// ── GET /api/fpo/payments ─────────────────────────────────────────────────────
router.get('/payments', asyncHandler(async (req, res) => {
  // Get orders linked to FPO listings
  const fpoListings = await prisma.produceListing.findMany({ where: { fpoId: req.userId! }, select: { id: true } });
  const listingIds = fpoListings.map((l) => l.id);

  const orders = await prisma.order.findMany({ where: { items: { some: { listingId: { in: listingIds } } } }, select: { id: true } });
  const orderIds = orders.map((o) => o.id);

  const payments = await prisma.payment.findMany({
    where: { orderId: { in: orderIds } },
    include: { order: { include: { buyer: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const totalReceived = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  const pendingPayments = payments.filter((p) => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0);

  res.json(ok({ payments, totalReceived, pendingPayments }));
}));

// ── GET /api/fpo/settlements ─────────────────────────────────────────────────
router.get('/settlements', asyncHandler(async (req, res) => {
  // Settlements = per-farmer summary of their produce contributions to this FPO
  const listings = await prisma.produceListing.findMany({
    where: { fpoId: req.userId! },
    include: { farmer: { include: { user: { select: { name: true, email: true } } } } },
  });

  const farmerMap = new Map<string, any>();
  for (const l of listings) {
    const fid = l.farmerId;
    if (!farmerMap.has(fid)) {
      farmerMap.set(fid, {
        farmer: { id: fid, name: l.farmer.user.name, email: l.farmer.user.email },
        quantity: 0,
        amount: 0,
        status: 'PENDING',
      });
    }
    const entry = farmerMap.get(fid)!;
    entry.quantity += l.availableQuantity;
    entry.amount += l.availableQuantity * (l.expectedPrice / 100);
  }

  const settlements = Array.from(farmerMap.values());
  res.json(ok({ settlements, total: settlements.length }));
}));

// ── GET /api/fpo/analytics/summary ──────────────────────────────────────────
router.get('/analytics/summary', asyncHandler(async (req, res) => {
  const fpoListings = await prisma.produceListing.findMany({ where: { fpoId: req.userId! }, select: { id: true } });
  const listingIds = fpoListings.map((l) => l.id);

  const [inventoryRows, activeOrders, completedOrders, totalRevenueResult] = await Promise.all([
    prisma.produceListing.findMany({ where: { fpoId: req.userId! } }),
    prisma.order.count({ where: { items: { some: { listingId: { in: listingIds } } }, status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'] } } }),
    prisma.order.count({ where: { items: { some: { listingId: { in: listingIds } } }, status: 'DELIVERED' } }),
    prisma.payment.aggregate({ where: { orderId: { in: (await prisma.order.findMany({ where: { items: { some: { listingId: { in: listingIds } } }, status: 'DELIVERED' }, select: { id: true } })).map((o) => o.id), }, status: 'PAID' }, _sum: { amount: true } }),
  ]);

  const totalInventory = inventoryRows.filter((l) => l.status === 'ACTIVE').reduce((s, l) => s + l.availableQuantity, 0);
  const cropSet = new Set(inventoryRows.map((l) => l.cropName));

  // Count unique farmers
  const farmerSet = new Set(inventoryRows.map((l) => l.farmerId));

  const inventoryByCrop = Array.from(
    inventoryRows.reduce((m, l) => {
      const key = l.cropName;
      m.set(key, { cropName: key, available: (m.get(key)?.available || 0) + (l.status === 'ACTIVE' ? l.availableQuantity : 0) });
      return m;
    }, new Map<string, any>()).values()
  );

  res.json(ok({
    totalFarmers: farmerSet.size,
    activeOrders,
    completedOrders,
    totalRevenue: totalRevenueResult._sum.amount || 0,
    totalInventory,
    pendingPayments: 0,
    totalBatches: cropSet.size,
    inventoryByCrop,
  }));
}));

// ── GET /api/fpo/notifications ───────────────────────────────────────────────
router.get('/notifications', asyncHandler(async (req, res) => {
  const { unreadOnly, page = '1', limit = '20' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { userId: req.userId! };
  if (unreadOnly === 'true') where.read = false;

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId: req.userId!, read: false } }),
  ]);

  res.json(ok({ notifications, total, unreadCount, page: Number(page) }));
}));

// ── PUT /api/fpo/notifications/:id/read ─────────────────────────────────────
router.put('/notifications/:id/read', asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { id: req.params.id, userId: req.userId! }, data: { read: true } });
  res.json(ok(null, 'Marked as read'));
}));

// ── Error handler ────────────────────────────────────────────────────────────
router.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[FPO Route Error]', err.message);
  res.status(err.statusCode || 500).json(fail(err.message || 'Internal server error', 'INTERNAL_ERROR'));
});

export default router;
