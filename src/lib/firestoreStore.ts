import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CartItem, OrderItemRecord, OrderRecord, PaymentMethod } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postalCode: string;
  country: string;
  tier: 'Atelier Member';
}

export interface ProfileUpdateInput {
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface ShippingInput {
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  paymentMethod: 'cod';
}

function clampStr(value: string | null | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

function inferName(fbUser: User, preferredName?: string): string {
  const candidate = clampStr(preferredName, 120) || clampStr(fbUser.displayName, 120);
  if (candidate) return candidate;
  const emailPrefix = (fbUser.email || 'Member').split('@')[0];
  return (
    clampStr(
      emailPrefix.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      120
    ) || 'Member'
  );
}

function sanitizeOrderId(): string {
  const tsPart = Date.now().toString(36).toUpperCase().slice(-5);
  const randBytes = new Uint32Array(1);
  crypto.getRandomValues(randBytes);
  const randPart = (randBytes[0] % 9000 + 1000).toString();
  return `UT-${tsPart}${randPart}`.replace(/[^A-Z0-9-]/g, '').slice(0, 40);
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

const inFlightProfiles = new Map<string, Promise<UserProfile>>();

function mapProfileData(uid: string, fbUser: User, data: Record<string, unknown>, preferredName?: string): UserProfile {
  return {
    uid: String(data.uid ?? uid),
    name: String(data.name ?? inferName(fbUser, preferredName)),
    email: String(data.email ?? fbUser.email ?? ''),
    phone: String(data.phone ?? ''),
    addressLine1: String(data.addressLine1 ?? ''),
    addressLine2: String(data.addressLine2 ?? ''),
    city: String(data.city ?? ''),
    postalCode: String(data.postalCode ?? ''),
    country: String(data.country ?? ''),
    tier: 'Atelier Member',
  };
}

export function ensureUserProfile(
  fbUser: User,
  preferredName?: string
): Promise<UserProfile> {
  const uid = fbUser.uid;
  const existingPromise = inFlightProfiles.get(uid);
  if (existingPromise) {
    return existingPromise;
  }

  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const promise = (async (): Promise<UserProfile> => {
    try {
      return await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists()) {
          return mapProfileData(uid, fbUser, snap.data() as Record<string, unknown>, preferredName);
        }

        const profile: UserProfile = {
          uid,
          name: inferName(fbUser, preferredName),
          email: clampStr(fbUser.email, 254),
          phone: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          postalCode: '',
          country: '',
          tier: 'Atelier Member',
        };

        tx.set(ref, {
          ...profile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return profile;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      inFlightProfiles.delete(uid);
    }
  })();

  inFlightProfiles.set(uid, promise);
  return promise;
}

export async function updateUserProfile(
  uid: string,
  updates: ProfileUpdateInput
): Promise<Partial<UserProfile>> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const sanitized: ProfileUpdateInput = {
    name: clampStr(updates.name, 120) || 'Member',
    phone: clampStr(updates.phone, 30),
    addressLine1: clampStr(updates.addressLine1, 200),
    addressLine2: clampStr(updates.addressLine2, 200),
    city: clampStr(updates.city, 100),
    postalCode: clampStr(updates.postalCode, 20),
    country: clampStr(updates.country, 80),
  };

  try {
    await updateDoc(ref, {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return sanitized;
}

export async function fetchUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const records: OrderRecord[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdAt = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : 0;
      const paymentMethod: PaymentMethod = d.paymentMethod === 'cod' ? 'cod' : 'card';
      return {
        id: String(d.id ?? docSnap.id),
        userId: String(d.userId ?? uid),
        date: String(d.date ?? ''),
        status: String(d.status ?? 'Confirmed · Preparing Shipment'),
        deliveryStatus: String(d.deliveryStatus ?? 'Preparing Shipment'),
        paymentMethod,
        paymentStatus: String(
          d.paymentStatus ??
            (paymentMethod === 'cod' ? 'Pending (Cash on Delivery)' : 'Paid (Card / UPI)')
        ),
        subtotal: Number(d.subtotal ?? 0),
        tax: Number(d.tax ?? 0),
        total: Number(d.total ?? 0),
        itemCount: Number(d.itemCount ?? 1),
        title: String(d.title ?? ''),
        summary: String(d.summary ?? ''),
        image: String(d.image ?? ''),
        ...(typeof d.productSlug === 'string' && d.productSlug
          ? { productSlug: d.productSlug }
          : {}),
        shippingName: String(d.shippingName ?? ''),
        shippingPhone: String(d.shippingPhone ?? ''),
        shippingAddress: String(d.shippingAddress ?? ''),
        shippingCity: String(d.shippingCity ?? ''),
        createdAtMs: createdAt,
      };
    });

    return records.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrderItems(
  uid: string,
  orderId: string
): Promise<OrderItemRecord[]> {
  const path = `users/${uid}/orders/${orderId}/items`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders', orderId, 'items'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        userId: String(d.userId ?? uid),
        orderId: String(d.orderId ?? orderId),
        slug: String(d.slug ?? ''),
        sku: String(d.sku ?? ''),
        name: String(d.name ?? ''),
        size: String(d.size ?? ''),
        color: String(d.color ?? ''),
        price: Number(d.price ?? 0),
        qty: Number(d.qty ?? 1),
        lineTotal: Number(d.lineTotal ?? 0),
        image: String(d.image ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOrderInFirestore(
  uid: string,
  cart: CartItem[],
  shipping: ShippingInput
): Promise<OrderRecord> {
  if (cart.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  if (shipping.paymentMethod !== 'cod') {
    throw new Error(
      'Online card and UPI payments are temporarily unavailable. Please place your order using Cash on Delivery.'
    );
  }

  const shippingName = clampStr(shipping.shippingName, 120);
  const shippingPhone = clampStr(shipping.shippingPhone, 30);
  const shippingAddress = clampStr(shipping.shippingAddress, 250);
  const shippingCity = clampStr(shipping.shippingCity, 120);

  if (!shippingName || !shippingPhone || !shippingAddress || !shippingCity) {
    throw new Error('Please complete all required shipping details before placing your order.');
  }

  const toStorableOrderImageUrl = (rawImage: string, slug: string): string => {
    const trimmed = clampStr(rawImage, 1000);
    if (trimmed.length >= 10 && /^https:\/\/.+/i.test(trimmed)) {
      return trimmed;
    }
    const safeSlug =
      clampStr(slug, 120)
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '') || 'product';
    return clampStr(`https://urban-thread.local/catalog/${safeSlug}`, 1000);
  };

  const normalizedItems = cart.map((item) => {
    const slug = clampStr(item.slug, 120).toLowerCase().replace(/[^a-z0-9-]/g, '');
    const sku = clampStr(item.sku, 40).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const name = clampStr(item.name, 160);
    const rawQty = Number(item.qty);
    const rawPrice = Number(item.price);

    if (!slug || !sku || !name) {
      throw new Error('One or more items in your bag are invalid. Please remove and re-add them.');
    }
    if (!Number.isFinite(rawQty) || rawQty < 1) {
      throw new Error('One or more item quantities in your bag are invalid.');
    }
    if (!Number.isFinite(rawPrice) || rawPrice < 0 || rawPrice > 5000000) {
      throw new Error('One or more item prices in your bag are invalid.');
    }

    const qty = Math.min(10, Math.round(rawQty));
    const price = roundMoney(rawPrice);
    const lineTotal = roundMoney(price * qty);

    if (lineTotal > 50000000) {
      throw new Error('Order line item exceeds the maximum allowed amount.');
    }

    return {
      slug,
      sku,
      name,
      size: clampStr(item.size, 40) || 'One Size',
      color: clampStr(item.color, 60) || 'Default',
      price,
      qty,
      lineTotal,
      image: toStorableOrderImageUrl(item.image, slug),
    };
  });

  const orderId = sanitizeOrderId();
  const orderPath = `users/${uid}/orders/${orderId}`;
  const first = normalizedItems[0];

  const subtotal = roundMoney(
    normalizedItems.reduce((acc, item) => acc + item.lineTotal, 0)
  );
  const tax = roundMoney(subtotal * 0.08);
  const total = roundMoney(subtotal + tax);
  const itemCount = normalizedItems.reduce((acc, item) => acc + item.qty, 0);

  if (itemCount < 1 || itemCount > 100) {
    throw new Error('Orders are limited to a maximum of 100 total items.');
  }
  if (subtotal > 50000000 || tax > 10000000 || total > 60000000) {
    throw new Error('Order total exceeds the maximum allowed amount.');
  }

  const date = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const paymentMethod: PaymentMethod = 'cod';
  const paymentStatus = 'Pending (Cash on Delivery)';
  const deliveryStatus = 'Preparing Shipment';
  const status = 'Confirmed · Preparing Shipment';

  const title = clampStr(
    normalizedItems.length === 1 ? first.name : `${first.name} + ${normalizedItems.length - 1} more`,
    200
  );
  const summary = clampStr(
    `${itemCount} item${itemCount === 1 ? '' : 's'} · Ship to ${shippingName}, ${shippingCity}`,
    400
  );

  const productSlug = first.slug;

  const orderDocPayload = {
    id: orderId,
    userId: uid,
    date,
    status,
    deliveryStatus,
    paymentMethod,
    paymentStatus,
    subtotal,
    tax,
    total,
    itemCount,
    title,
    summary,
    image: first.image,
    ...(productSlug ? { productSlug } : {}),
    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  const orderRef = doc(db, 'users', uid, 'orders', orderId);
  batch.set(orderRef, orderDocPayload);

  normalizedItems.forEach((item, idx) => {
    const itemRef = doc(db, 'users', uid, 'orders', orderId, 'items', `item-${idx}`);
    batch.set(itemRef, {
      userId: uid,
      orderId,
      slug: item.slug,
      sku: item.sku,
      name: item.name,
      size: item.size,
      color: item.color,
      price: item.price,
      qty: item.qty,
      lineTotal: item.lineTotal,
      image: item.image,
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, orderPath);
  }

  return {
    id: orderId,
    userId: uid,
    date,
    status,
    deliveryStatus,
    paymentMethod,
    paymentStatus,
    subtotal,
    tax,
    total,
    itemCount,
    title,
    summary,
    image: orderDocPayload.image,
    ...(productSlug ? { productSlug } : {}),
    shippingName,
    shippingPhone,
    shippingAddress,
    shippingCity,
    createdAtMs: Date.now(),
  };
}
