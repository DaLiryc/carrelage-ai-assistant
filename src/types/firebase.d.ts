// Type declarations for Firebase modules
declare module 'firebase/app' {
  export interface FirebaseApp {
    name: string;
    options: {
      apiKey: string;
      authDomain: string;
      projectId: string;
      storageBucket: string;
      messagingSenderId: string;
      appId: string;
    };
  }

  export interface FirebaseOptions {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId?: string;
  }

  export function initializeApp(options: FirebaseOptions, name?: string): FirebaseApp;
  export function getApp(name?: string): FirebaseApp;
  export function getApps(): FirebaseApp[];
}

declare module 'firebase/auth' {
  import { FirebaseApp } from 'firebase/app';

  export interface Auth {
    app: FirebaseApp;
    currentUser: User | null;
    languageCode: string | null;
    useDeviceLanguage(): void;
    onAuthStateChanged(nextOrObserver: (user: User | null) => void): () => void;
  }

  export interface User {
    uid: string;
    email: string | null;
    emailVerified: boolean;
    displayName: string | null;
    photoURL: string | null;
    phoneNumber: string | null;
    isAnonymous: boolean;
    metadata: {
      creationTime: string;
      lastSignInTime: string;
    };
    providerData: UserInfo[];
    refreshToken: string;
    tenantId: string | null;
    delete(): Promise<void>;
    getIdToken(forceRefresh?: boolean): Promise<string>;
    updateEmail(newEmail: string): Promise<void>;
    updatePassword(newPassword: string): Promise<void>;
    updateProfile(profile: { displayName?: string, photoURL?: string }): Promise<void>;
  }

  export interface UserInfo {
    uid: string;
    displayName: string | null;
    email: string | null;
    phoneNumber: string | null;
    photoURL: string | null;
    providerId: string;
  }

  export interface AuthProvider {
    providerId: string;
  }

  export interface UserCredential {
    user: User;
    providerId: string | null;
    operationType: string;
  }

  export function getAuth(app?: FirebaseApp): Auth;
  export function signInWithEmailAndPassword(auth: Auth, email: string, password: string): Promise<UserCredential>;
  export function createUserWithEmailAndPassword(auth: Auth, email: string, password: string): Promise<UserCredential>;
  export function signOut(auth: Auth): Promise<void>;
  export function signInAnonymously(auth: Auth): Promise<UserCredential>;
  export function sendPasswordResetEmail(auth: Auth, email: string): Promise<void>;
  export function linkWithCredential(user: User, credential: AuthCredential): Promise<UserCredential>;
  export function EmailAuthProvider(): AuthProvider;
  export function EmailAuthCredential(email: string, password: string): AuthCredential;

  export interface AuthCredential {
    providerId: string;
    signInMethod: string;
  }
}

declare module 'firebase/firestore' {
  import { FirebaseApp } from 'firebase/app';

  export interface Firestore {
    app: FirebaseApp;
    type: string;
  }

  export interface DocumentReference<T = DocumentData> {
    id: string;
    path: string;
    parent: CollectionReference<T>;
    converter: null | FirestoreDataConverter<T>;
  }

  export interface CollectionReference<T = DocumentData> extends Query<T> {
    id: string;
    path: string;
    parent: DocumentReference | null;
    converter: null | FirestoreDataConverter<T>;
  }

  export interface Query<T = DocumentData> {
    converter: null | FirestoreDataConverter<T>;
  }

  export interface DocumentData {
    [key: string]: any;
  }

  export interface DocumentSnapshot<T = DocumentData> {
    id: string;
    ref: DocumentReference<T>;
    exists(): boolean;
    data(): T | undefined;
    get(fieldPath: string): any;
  }

  export interface QuerySnapshot<T = DocumentData> {
    docs: Array<QueryDocumentSnapshot<T>>;
    empty: boolean;
    size: number;
    forEach(callback: (result: QueryDocumentSnapshot<T>) => void): void;
  }

  export interface QueryDocumentSnapshot<T = DocumentData> extends DocumentSnapshot<T> {
    data(): T;
  }

  export interface FirestoreDataConverter<T> {
    toFirestore(modelObject: T): DocumentData;
    fromFirestore(snapshot: QueryDocumentSnapshot): T;
  }

  export interface SetOptions {
    merge?: boolean;
    mergeFields?: Array<string>;
  }

  export function getFirestore(app?: FirebaseApp): Firestore;
  export function collection(firestore: Firestore, path: string): CollectionReference;
  export function doc(firestore: Firestore, path: string, ...pathSegments: string[]): DocumentReference;
  export function doc(reference: CollectionReference, path?: string): DocumentReference;
  export function getDoc<T = DocumentData>(reference: DocumentReference<T>): Promise<DocumentSnapshot<T>>;
  export function getDocs<T = DocumentData>(query: Query<T>): Promise<QuerySnapshot<T>>;
  export function setDoc<T>(reference: DocumentReference<T>, data: Partial<T>, options?: SetOptions): Promise<void>;
  export function updateDoc<T>(reference: DocumentReference<T>, data: Partial<T>): Promise<void>;
  export function deleteDoc(reference: DocumentReference): Promise<void>;
  export function query<T = DocumentData>(
    query: Query<T>,
    ...queryConstraints: any[]
  ): Query<T>;
  export function where(
    fieldPath: string,
    opStr: string,
    value: any
  ): any;
  export function orderBy(fieldPath: string, directionStr?: 'asc' | 'desc'): any;
  export function limit(limit: number): any;
  export function serverTimestamp(): any;
}

declare module 'firebase/storage' {
  import { FirebaseApp } from 'firebase/app';

  export interface Storage {
    app: FirebaseApp;
    maxOperationRetryTime: number;
    maxUploadRetryTime: number;
  }

  export interface StorageReference {
    bucket: string;
    fullPath: string;
    name: string;
    parent: StorageReference | null;
    root: StorageReference;
  }

  export interface UploadResult {
    metadata: FullMetadata;
    ref: StorageReference;
  }

  export interface FullMetadata {
    bucket: string;
    contentType: string | null;
    customMetadata: {
      [key: string]: string;
    } | null;
    fullPath: string;
    generation: string;
    md5Hash: string | null;
    metageneration: string;
    name: string;
    size: number;
    timeCreated: string;
    timeModified: string;
    type: string;
  }

  export function getStorage(app?: FirebaseApp, url?: string): Storage;
  export function ref(storage: Storage, url?: string): StorageReference;
  export function uploadBytes(
    ref: StorageReference,
    data: Blob | Uint8Array | ArrayBuffer,
    metadata?: any
  ): Promise<UploadResult>;
  export function getDownloadURL(ref: StorageReference): Promise<string>;
  export function deleteObject(ref: StorageReference): Promise<void>;
} 