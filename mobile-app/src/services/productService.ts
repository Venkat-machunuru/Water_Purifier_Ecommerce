import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/config/firebase';
import type { Product } from '@shared/models';

export function subscribeToCatalog(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, 'products'), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Product),
        id: d.id,
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function getProductById(productId: string): Promise<Product | null> {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'products', productId));
  if (!snap.exists()) return null;
  return { ...(snap.data() as Product), id: snap.id };
}
