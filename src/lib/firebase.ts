import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const OWNER_EMAIL = 'francisowen.7454@gmail.com';
export const OWNER_WHATSAPP_NUMBER = '255759237454';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function isVerifiedOwner(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === OWNER_EMAIL.toLowerCase(),
  );
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}

export function subscribeOwnerAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export type ClientRequestStatus = 'new' | 'contacted' | 'in_progress' | 'completed';
export type ProjectTierEnum = 'MVP' | 'Growth' | 'Enterprise';

export interface SubmitClientRequestInput {
  clientName: string;
  websiteName: string;
  businessType: string;
  websiteType: string;
  pages: number;
  integrations: string[];
  answersSummary: string;
  recommendationsSummary: string;
  projectTier: ProjectTierEnum;
  estimatedBudget: string;
  estimatedTime: string;
}

export interface ClientRequestRecord extends SubmitClientRequestInput {
  id: string;
  status: ClientRequestStatus;
  isRead: boolean;
  recipientEmail: string;
  createdAtMs: number;
  updatedAtMs?: number;
}

function clampString(value: string, maxLen: number, fallback: string): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen - 3)}...` : trimmed;
}

export async function submitClientRequest(input: SubmitClientRequestInput): Promise<string> {
  const path = 'clientRequests';
  const clampedPages = Math.min(30, Math.max(1, Math.round(input.pages)));
  const payload = {
    clientName: clampString(input.clientName, 120, 'Client'),
    websiteName: clampString(input.websiteName, 120, 'New Website'),
    businessType: clampString(input.businessType, 100, 'General Business'),
    websiteType: clampString(input.websiteType, 100, 'Business Website'),
    pages: clampedPages,
    integrations: input.integrations
      .slice(0, 6)
      .map((item) => clampString(String(item), 60, 'feature')),
    answersSummary: clampString(input.answersSummary, 800, 'Confirmed setup'),
    recommendationsSummary: clampString(input.recommendationsSummary, 800, 'Standard configuration'),
    projectTier: input.projectTier,
    estimatedBudget: clampString(input.estimatedBudget, 80, '$400 - $500'),
    estimatedTime: clampString(input.estimatedTime, 80, '2-3 days'),
    status: 'new' as const,
    isRead: false,
    recipientEmail: OWNER_EMAIL,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: unknown }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function subscribeClientRequests(
  onData: (records: ClientRequestRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'clientRequests';
  const q = query(collection(db, path), where('recipientEmail', '==', OWNER_EMAIL));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: ClientRequestRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          clientName: String(data.clientName ?? ''),
          websiteName: String(data.websiteName ?? ''),
          businessType: String(data.businessType ?? ''),
          websiteType: String(data.websiteType ?? ''),
          pages: Number(data.pages ?? 1),
          integrations: Array.isArray(data.integrations) ? data.integrations.map(String) : [],
          answersSummary: String(data.answersSummary ?? ''),
          recommendationsSummary: String(data.recommendationsSummary ?? ''),
          projectTier: (data.projectTier as ProjectTierEnum) ?? 'MVP',
          estimatedBudget: String(data.estimatedBudget ?? ''),
          estimatedTime: String(data.estimatedTime ?? ''),
          status: (data.status as ClientRequestStatus) ?? 'new',
          isRead: Boolean(data.isRead),
          recipientEmail: String(data.recipientEmail ?? OWNER_EMAIL),
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: data.updatedAt ? timestampToMs(data.updatedAt) : undefined,
        };
      });

      rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedErr) {
        onError(wrappedErr instanceof Error ? wrappedErr : new Error(String(wrappedErr)));
      }
    },
  );
}

export async function updateClientRequestStatus(
  requestId: string,
  status: ClientRequestStatus,
): Promise<void> {
  const path = `clientRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'clientRequests', requestId), {
      status,
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markClientRequestRead(requestId: string, isRead: boolean): Promise<void> {
  const path = `clientRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'clientRequests', requestId), {
      isRead,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllClientRequestsRead(unreadIds: string[]): Promise<void> {
  if (unreadIds.length === 0) return;
  const path = 'clientRequests';
  try {
    const batch = writeBatch(db);
    for (const id of unreadIds) {
      batch.update(doc(db, 'clientRequests', id), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
