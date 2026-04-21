import { Client, Account, Databases, Storage } from 'appwrite';

export const client = new Client();

client
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const databases = new Databases(client);
export const storage = new Storage(client);
export const account = new Account(client);

export const APPWRITE_CONFIG = {
    endpoint:     import.meta.env.VITE_APPWRITE_ENDPOINT,
    projectId:    import.meta.env.VITE_APPWRITE_PROJECT_ID,
    dbId:         import.meta.env.VITE_APPWRITE_DATABASE_ID,
    collectionId: import.meta.env.VITE_APPWRITE_COLLECTION_ID,
    bucketId:     import.meta.env.VITE_APPWRITE_BUCKET_ID,
};