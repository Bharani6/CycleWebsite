import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { INITIAL_CYCLES, INITIAL_ORDERS } from '../data/mock-cycles.data';
import { PaginatedResponse } from '../models/api-response.model';
import { DashboardOverview } from '../../features/dashboard/models/dashboard.model';
import {
  CreateOrderPayload,
  Cycle,
  CyclePayload,
  OrderRecord,
} from '../../features/storefront/models/cycle.model';
import {
  CreateUserPayload,
  UpdateUserPayload,
  User,
} from '../../features/users/models/user.model';

const MOCK_LATENCY_MS = 220;

let cycleStore: Cycle[] = [...INITIAL_CYCLES];
let orderStore: OrderRecord[] = [...INITIAL_ORDERS];

let userStore: User[] = [
  {
    id: 'usr-101',
    name: 'D. Sathya',
    email: 'admin@sathyacyclemart.in',
    role: 'Admin',
    status: 'Active',
    department: 'Proprietor',
    phone: '+91 86104 84317',
    permissions: ['inventory:write', 'orders:manage', 'users:write'],
    lastActive: '2026-12-31T08:42:00Z',
    createdAt: '2024-02-14T10:00:00Z',
  },
  {
    id: 'usr-102',
    name: 'R. Dhandapani',
    email: 'dhandapani@sathyacyclemart.in',
    role: 'Admin',
    status: 'Active',
    department: 'Proprietor',
    phone: '+91 94428 52729',
    permissions: ['inventory:write', 'orders:manage'],
    lastActive: '2026-12-31T07:15:00Z',
    createdAt: '2024-06-08T09:30:00Z',
  },
  {
    id: 'usr-103',
    name: 'Divya Bharathi',
    email: 'divya@sathyacyclemart.in',
    role: 'Analyst',
    status: 'Active',
    department: 'Accounts & EMI',
    phone: '+91 98400 55662',
    permissions: ['reports:export', 'orders:read'],
    lastActive: '2026-12-30T19:05:00Z',
    createdAt: '2025-01-21T14:20:00Z',
  },
  {
    id: 'usr-104',
    name: 'Vignesh Kumar',
    email: 'vignesh@sathyacyclemart.in',
    role: 'Manager',
    status: 'Active',
    department: 'Service Workshop',
    phone: '+91 98400 77883',
    permissions: ['service:manage', 'inventory:read'],
    lastActive: '2026-12-31T08:10:00Z',
    createdAt: '2025-04-12T08:00:00Z',
  },
  {
    id: 'usr-105',
    name: 'Arjun Krishnan',
    email: 'arjun.k@example.in',
    role: 'Viewer',
    status: 'Active',
    department: 'VIP Customer',
    phone: '+91 98401 22419',
    permissions: ['orders:read'],
    lastActive: '2026-12-30T14:20:00Z',
    createdAt: '2026-10-02T12:15:00Z',
  },
  {
    id: 'usr-106',
    name: 'Ananya Nair',
    email: 'ananya.nair@sathyacyclemart.in',
    role: 'Viewer',
    status: 'Pending',
    department: 'Accessories Counter',
    phone: '+91 98400 99114',
    permissions: ['inventory:read'],
    lastActive: '2026-12-27T13:22:00Z',
    createdAt: '2026-12-22T10:10:00Z',
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildDashboardOverview(): DashboardOverview {
  const totalUnits = cycleStore.reduce((sum, c) => sum + c.stock, 0);
  const inStockModels = cycleStore.filter((c) => c.stock > 0).length;
  const orderValue = orderStore.reduce((sum, o) => sum + o.totalInr, 0);
  const pendingOrders = orderStore.filter((o) => o.status !== 'Ready for Pickup').length;

  const recentOrderEvents = orderStore.slice(0, 2).map((ord) => ({
    id: `act-${ord.id}`,
    actor: ord.customerName,
    action: `Placed inquiry ${ord.orderRef} (${ord.deliveryMode})`,
    category: 'Orders',
    timestamp: ord.createdAt.slice(0, 10),
    tone: 'success' as const,
  }));

  return {
    metrics: [
      {
        id: 'total-revenue',
        label: 'Active Order Value',
        value: `₹${orderValue.toLocaleString('en-IN')}`,
        changeLabel: `${orderStore.length} showroom inquiries`,
        trend: 'up',
        icon: 'payments',
        tone: 'primary',
      },
      {
        id: 'units-in-stock',
        label: 'Cycles in Stock',
        value: String(totalUnits),
        changeLabel: `${inStockModels} of ${cycleStore.length} models ready`,
        trend: 'up',
        icon: 'pedal_bike',
        tone: 'success',
      },
      {
        id: 'pending-orders',
        label: 'Orders to Prepare',
        value: String(pendingOrders),
        changeLabel: pendingOrders > 0 ? 'Needs showroom prep' : 'All orders ready',
        trend: pendingOrders > 0 ? 'neutral' : 'up',
        icon: 'pending_actions',
        tone: 'warning',
      },
      {
        id: 'team-members',
        label: 'Staff & Accounts',
        value: String(userStore.length),
        changeLabel: 'Role-based access enabled',
        trend: 'up',
        icon: 'groups',
        tone: 'info',
      },
    ],
    monthlyActivity: [
      { month: 'Jul', value: 34, percentage: 49 },
      { month: 'Aug', value: 42, percentage: 60 },
      { month: 'Sep', value: 48, percentage: 69 },
      { month: 'Oct', value: 57, percentage: 81 },
      { month: 'Nov', value: 64, percentage: 91 },
      { month: 'Dec', value: 70, percentage: 100 },
    ],
    recentActivity: [
      ...recentOrderEvents,
      {
        id: 'act-3',
        actor: 'Vignesh Kumar',
        action: 'Completed free first tune-up for 6 Trek & Montra bikes',
        category: 'Service',
        timestamp: '3 hours ago',
        tone: 'info',
      },
      {
        id: 'act-4',
        actor: 'R. Dhandapani',
        action: 'Updated showroom stock for Meraki E7 electric series',
        category: 'Inventory',
        timestamp: 'Yesterday',
        tone: 'warning',
      },
    ],
    lastUpdated: new Date().toISOString(),
  };
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockApi || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const path = req.url.slice(environment.apiUrl.length).split('?')[0];

  // --- CYCLES CATALOG & INVENTORY ---
  if (req.method === 'GET' && path === '/cycles') {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const category = req.params.get('category') ?? 'All';
    const brand = req.params.get('brand') ?? 'All';
    const wheelSize = req.params.get('wheelSize') ?? 'All';
    const frameSize = req.params.get('frameSize') ?? 'All';
    const maxPriceParam = req.params.get('maxPrice');
    const maxPrice = maxPriceParam ? Number(maxPriceParam) : null;
    const inStockOnly = req.params.get('inStockOnly') === 'true';
    const sort = req.params.get('sort') ?? 'featured';

    const filtered = cycleStore.filter((cycle) => {
      const matchesSearch =
        !search ||
        cycle.name.toLowerCase().includes(search) ||
        cycle.brand.toLowerCase().includes(search) ||
        cycle.category.toLowerCase().includes(search) ||
        cycle.shortDescription.toLowerCase().includes(search);
      const matchesCategory = category === 'All' || cycle.category === category;
      const matchesBrand = brand === 'All' || cycle.brand === brand;
      const matchesWheel = wheelSize === 'All' || cycle.specs.wheelSize === wheelSize;
      const matchesFrame = frameSize === 'All' || cycle.frameSizes.includes(frameSize);
      const matchesPrice = maxPrice == null || cycle.priceInr <= maxPrice;
      const matchesStock = !inStockOnly || cycle.stock > 0;
      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesWheel &&
        matchesFrame &&
        matchesPrice &&
        matchesStock
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.priceInr - b.priceInr;
        case 'price-desc':
          return b.priceInr - a.priceInr;
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'newest':
          return b.createdAt.localeCompare(a.createdAt);
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount;
      }
    });

    return of(new HttpResponse<Cycle[]>({ status: 200, body: sorted })).pipe(
      delay(MOCK_LATENCY_MS)
    );
  }

  if (req.method === 'POST' && path === '/cycles') {
    const payload = req.body as CyclePayload;
    const baseSlug = slugify(`${payload.brand}-${payload.name}`);
    const uniqueSlug = cycleStore.some((c) => c.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const created: Cycle = {
      id: `cyc-${Date.now()}`,
      slug: uniqueSlug,
      name: payload.name.trim(),
      brand: payload.brand.trim(),
      category: payload.category,
      priceInr: payload.priceInr,
      mrpInr: Math.max(payload.mrpInr, payload.priceInr),
      rating: 4.6,
      reviewCount: 0,
      stock: payload.stock,
      imageUrl: payload.imageUrl,
      shortDescription: payload.shortDescription.trim(),
      description: payload.description.trim(),
      badge: payload.badge,
      featured: payload.featured,
      frameSizes: payload.frameSizes,
      colors: payload.colors,
      specs: payload.specs,
      createdAt: new Date().toISOString(),
    };

    cycleStore = [created, ...cycleStore];
    return of(new HttpResponse<Cycle>({ status: 201, body: created })).pipe(
      delay(MOCK_LATENCY_MS)
    );
  }

  const cycleMatch = /^\/cycles\/([^/]+)$/.exec(path);
  if (cycleMatch) {
    const identifier = decodeURIComponent(cycleMatch[1]);

    if (req.method === 'GET') {
      const found = cycleStore.find(
        (c) => c.slug === identifier || c.id === identifier
      );
      if (!found) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              statusText: 'Cycle Not Found',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }
      return of(new HttpResponse<Cycle>({ status: 200, body: found })).pipe(
        delay(MOCK_LATENCY_MS)
      );
    }

    if (req.method === 'PUT') {
      const payload = req.body as CyclePayload;
      const existing = cycleStore.find((c) => c.id === identifier);
      if (!existing) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              statusText: 'Cycle Not Found',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }
      const updated: Cycle = {
        ...existing,
        name: payload.name.trim(),
        brand: payload.brand.trim(),
        category: payload.category,
        priceInr: payload.priceInr,
        mrpInr: Math.max(payload.mrpInr, payload.priceInr),
        stock: payload.stock,
        imageUrl: payload.imageUrl,
        shortDescription: payload.shortDescription.trim(),
        description: payload.description.trim(),
        badge: payload.badge,
        featured: payload.featured,
        frameSizes: payload.frameSizes,
        colors: payload.colors,
        specs: payload.specs,
      };
      cycleStore = cycleStore.map((c) => (c.id === identifier ? updated : c));
      return of(new HttpResponse<Cycle>({ status: 200, body: updated })).pipe(
        delay(MOCK_LATENCY_MS)
      );
    }

    if (req.method === 'DELETE') {
      const exists = cycleStore.some((c) => c.id === identifier);
      if (!exists) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              statusText: 'Cycle Not Found',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }
      cycleStore = cycleStore.filter((c) => c.id !== identifier);
      return of(
        new HttpResponse({
          status: 200,
          body: { message: 'Cycle removed from catalog.' },
        })
      ).pipe(delay(MOCK_LATENCY_MS));
    }
  }

  // --- ORDERS / INQUIRIES ---
  if (req.method === 'GET' && path === '/orders') {
    return of(new HttpResponse<OrderRecord[]>({ status: 200, body: orderStore })).pipe(
      delay(MOCK_LATENCY_MS)
    );
  }

  if (req.method === 'POST' && path === '/orders') {
    const payload = req.body as CreateOrderPayload;
    const subtotalInr = payload.items.reduce(
      (sum, item) => sum + item.unitPriceInr * item.quantity,
      0
    );
    const deliveryFeeInr = payload.deliveryMode === 'Home Delivery' ? 499 : 0;
    const refNumber = 2403 + orderStore.length;

    const record: OrderRecord = {
      ...payload,
      id: `ord-${Date.now()}`,
      orderRef: `SCM-${refNumber}`,
      subtotalInr,
      deliveryFeeInr,
      totalInr: subtotalInr + deliveryFeeInr,
      status: 'Confirmed Inquiry',
      createdAt: new Date().toISOString(),
    };

    orderStore = [record, ...orderStore];

    // Decrement ordered stock counts in mock store
    cycleStore = cycleStore.map((cycle) => {
      const orderedQty = payload.items
        .filter((i) => i.cycleId === cycle.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      return orderedQty > 0
        ? { ...cycle, stock: Math.max(0, cycle.stock - orderedQty) }
        : cycle;
    });

    return of(new HttpResponse<OrderRecord>({ status: 201, body: record })).pipe(
      delay(MOCK_LATENCY_MS)
    );
  }

  // --- ADMIN DASHBOARD ---
  if (req.method === 'GET' && path === '/dashboard') {
    return of(
      new HttpResponse<DashboardOverview>({
        status: 200,
        body: buildDashboardOverview(),
      })
    ).pipe(delay(MOCK_LATENCY_MS));
  }

  // --- ADMIN USERS / STAFF ---
  if (req.method === 'GET' && path === '/users') {
    const search = (req.params.get('search') ?? '').trim().toLowerCase();
    const role = req.params.get('role') ?? 'All';
    const status = req.params.get('status') ?? 'All';
    const page = Number(req.params.get('page') ?? 0);
    const pageSize = Number(req.params.get('pageSize') ?? 10);

    const filtered = userStore.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.department.toLowerCase().includes(search);
      const matchesRole = role === 'All' || user.role === role;
      const matchesStatus = status === 'All' || user.status === status;
      return matchesSearch && matchesRole && matchesStatus;
    });

    const start = page * pageSize;
    const paged = filtered.slice(start, start + pageSize);

    const body: PaginatedResponse<User> = {
      items: paged,
      total: filtered.length,
      page,
      pageSize,
    };

    return of(new HttpResponse({ status: 200, body })).pipe(delay(MOCK_LATENCY_MS));
  }

  if (req.method === 'POST' && path === '/users') {
    const payload = req.body as CreateUserPayload;
    const duplicate = userStore.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );

    if (duplicate) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            statusText: 'Conflict',
            url: req.url,
          })
      ).pipe(delay(MOCK_LATENCY_MS));
    }

    const now = new Date().toISOString();
    const created: User = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: payload.role,
      status: payload.status,
      department: payload.department.trim(),
      phone: payload.phone.trim(),
      permissions: payload.permissions,
      lastActive: now,
      createdAt: now,
    };

    userStore = [created, ...userStore];

    return of(new HttpResponse({ status: 201, body: created })).pipe(
      delay(MOCK_LATENCY_MS)
    );
  }

  const userIdMatch = /^\/users\/([^/]+)$/.exec(path);
  if (userIdMatch) {
    const userId = userIdMatch[1];

    if (req.method === 'PUT') {
      const payload = req.body as UpdateUserPayload;
      const index = userStore.findIndex((u) => u.id === userId);
      if (index === -1) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              statusText: 'Not Found',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }

      const emailConflict = userStore.some(
        (u) =>
          u.id !== userId &&
          u.email.toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (emailConflict) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 409,
              statusText: 'Conflict',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }

      const updated: User = {
        ...userStore[index],
        name: payload.name.trim(),
        email: payload.email.trim(),
        role: payload.role,
        status: payload.status,
        department: payload.department.trim(),
        phone: payload.phone.trim(),
        permissions: payload.permissions,
      };
      userStore = userStore.map((u) => (u.id === userId ? updated : u));

      return of(new HttpResponse({ status: 200, body: updated })).pipe(
        delay(MOCK_LATENCY_MS)
      );
    }

    if (req.method === 'DELETE') {
      const exists = userStore.some((u) => u.id === userId);
      if (!exists) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 404,
              statusText: 'Not Found',
              url: req.url,
            })
        ).pipe(delay(MOCK_LATENCY_MS));
      }

      userStore = userStore.filter((u) => u.id !== userId);

      return of(
        new HttpResponse({
          status: 200,
          body: { message: 'User removed successfully.' },
        })
      ).pipe(delay(MOCK_LATENCY_MS));
    }
  }

  return next(req);
};
