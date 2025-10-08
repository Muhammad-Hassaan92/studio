import { FieldValue, Timestamp } from 'firebase/firestore';

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  role: 'farmer' | 'advisor' | 'admin';
  preferredLanguage?: 'en' | 'ur';
  createdAt: Timestamp | FieldValue;
};

export type Farm = {
  id: string; // Document ID
  ownerId: string;
  name: string;
  location: { lat: number; lng: number }; // In Firestore, this would be a GeoPoint
  soilType: string;
  irrigationMethod: string;
  createdAt: Timestamp | FieldValue;
};

export type Crop = {
  id: string; // Document ID
  farmId: string;
  type: string;
  soilMoisture: number; // percentage
  temperature: number; // Celsius
  yieldEstimate: number; // tons per hectare
  nextIrrigationDue: Timestamp | FieldValue;
  healthStatus: 'Healthy' | 'Needs Attention' | 'Critical';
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
