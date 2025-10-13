
import { FieldValue, Timestamp, GeoPoint } from 'firebase/firestore';

export type UserProfile = {
  uid: string;
  name: string;
  phoneNumber: string;
  age: number;
  city: string;
  role: 'farmer';
  preferredLanguage?: 'en' | 'ur';
  createdAt: Timestamp | FieldValue;
};

export type Farm = {
  id: string; // Document ID
  ownerId: string;
  name: string;
  location?: {
    coordinates: GeoPoint;
    address: string;
  };
  area: number;
  soilType: string;
  irrigationMethod: string;
  createdAt: Timestamp | FieldValue;
};

export type Crop = {
  id: string; // Document ID
  farmId: string;
  ownerId: string; // UID of the user who owns this crop/farm
  cropName: string;
  plantingDate: Timestamp;
  expectedHarvest: Timestamp;
  yieldEstimate: number;
  irrigationFrequency: string;
  createdAt: Timestamp | FieldValue;
};

export type IrrigationAlert = {
  id: string; // Document ID
  farmId: string;
  cropId: string;
  cropType: string;
  message: string;
  timestamp: Timestamp | FieldValue;
  severity: 'Low' | 'Medium' | 'High';
};

export type Advisory = {
  id: string; // Document ID
  farmId: string;
  title: string;
  message: string;
  timestamp: Timestamp | FieldValue;
  source: 'AI' | 'Advisor';
};

export type CropHealthResult = {
  id: string;
  userId: string;
  crop: string;
  imageUrl: string;
  disease: string;
  confidence: string;
  advice: string;
  createdAt: Timestamp | FieldValue;
};

export type WithId<T> = T & { id: string };
