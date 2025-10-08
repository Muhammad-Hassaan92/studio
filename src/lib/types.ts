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
  name: string;
  location: {
    lat: number;
    lng: number;
  };
  soilType: string;
  irrigationMethod: string;
  ownerId: string;
};

export type Crop = {
  id: string;
  farmId: string;
  type: 'Wheat' | 'Corn' | 'Cotton' | 'Rice';
  soilMoisture: number; // percentage
  temperature: number; // Celsius
  yieldEstimate: number; // tons per hectare
  nextIrrigationDue: string; // ISO date string
  healthStatus: 'Healthy' | 'Needs Attention' | 'Critical';
};

export type IrrigationAlert = {
  id: string;
  cropId: string;
  cropType: Crop['type'];
  farmName: string;
  message: string;
  timestamp: string; // ISO date string
  severity: 'Low' | 'Medium' | 'High';
};

export type Advisory = {
  id:string;
  title: string;
  message: string;
  timestamp: string; // ISO date string
  source: 'AI' | 'Advisor';
};
