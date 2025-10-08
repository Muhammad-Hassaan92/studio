import { Timestamp } from 'firebase/firestore';

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  role: 'farmer' | 'advisor' | 'admin';
  preferredLanguage?: 'en' | 'ur';
  createdAt: Timestamp;
};

export type Farm = {
  id: string;
  ownerId: string;
  name: string;
  location: {
    lat: number;
    lng: number;
  };
  soilType: string;
  irrigationMethod: string;
};

export type Crop = {
  id: string;
  farmId: string;
  type: 'Wheat' | 'Corn' | 'Cotton' | 'Rice';
  soilMoisture: number; // percentage
  temperature: number; // Celsius
  yieldEstimate: number; // tons per hectare
  nextIrrigationDue: Timestamp;
  healthStatus: 'Healthy' | 'Needs Attention' | 'Critical';
};

export type IrrigationAlert = {
  id: string;
  farmId: string;
  cropId: string;
  cropType: Crop['type'];
  message: string;
  timestamp: Timestamp;
  severity: 'Low' | 'Medium' | 'High';
};

export type Advisory = {
  id: string;
  farmId: string;
  title: string;
  message: string;
  timestamp: Timestamp;
  source: 'AI' | 'Advisor';
};
