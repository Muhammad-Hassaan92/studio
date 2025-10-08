import type { Farm, Crop, IrrigationAlert, Advisory } from './types';
import { subDays, formatISO } from 'date-fns';

// Note: mockUser is no longer the source of truth for the logged-in user.
// It can be used for prototyping or as a fallback.
export const mockUser = {
  id: 'user-1',
  name: 'Ahmad Khan',
  email: 'ahmad.khan@example.com',
  avatarUrl: 'https://picsum.photos/seed/avatar1/100/100',
  role: 'Farmer',
  preferredLanguage: 'en',
};

export const mockFarms: Farm[] = [
  {
    id: 'farm-1',
    name: "Khan's Greenfield",
    location: { lat: 30.3753, lng: 69.3451 },
    soilType: 'Loam',
    irrigationMethod: 'Drip Irrigation',
    ownerId: 'user-1',
  },
];

export const mockCrops: Crop[] = [
  {
    id: 'crop-1',
    farmId: 'farm-1',
    type: 'Wheat',
    soilMoisture: 35,
    temperature: 22,
    yieldEstimate: 4.5,
    nextIrrigationDue: formatISO(new Date()),
    healthStatus: 'Needs Attention',
  },
  {
    id: 'crop-2',
    farmId: 'farm-1',
    type: 'Corn',
    soilMoisture: 65,
    temperature: 28,
    yieldEstimate: 7.2,
    nextIrrigationDue: formatISO(new Date(new Date().getTime() + 3 * 24 * 60 * 60 * 1000)),
    healthStatus: 'Healthy',
  },
  {
    id: 'crop-3',
    farmId: 'farm-1',
    type: 'Cotton',
    soilMoisture: 55,
    temperature: 30,
    yieldEstimate: 2.1,
    nextIrrigationDue: formatISO(new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000)),
    healthStatus: 'Healthy',
  },
];

export const mockAlerts: IrrigationAlert[] = [
  {
    id: 'alert-1',
    cropId: 'crop-1',
    cropType: 'Wheat',
    farmName: "Khan's Greenfield",
    message: 'Soil moisture is critically low (35%). Immediate irrigation required.',
    timestamp: formatISO(subDays(new Date(), 0)),
    severity: 'High',
  },
  {
    id: 'alert-2',
    cropId: 'crop-3',
    cropType: 'Cotton',
    farmName: "Khan's Greenfield",
    message: 'Soil moisture is slightly below optimal levels (55%). Monitor closely.',
    timestamp: formatISO(subDays(new Date(), 2)),
    severity: 'Medium',
  },
];

export const mockAdvisories: Advisory[] = [
  {
    id: 'advisory-1',
    title: 'Nitrogen Boost for Wheat',
    message:
      'AI analysis of soil data indicates a nitrogen deficiency. Recommend applying 50kg/ha of urea fertilizer to improve yield potential for your wheat crop.',
    timestamp: formatISO(subDays(new Date(), 1)),
    source: 'AI',
  },
  {
    id: 'advisory-2',
    title: 'Pest Alert: Corn Borers',
    message:
      'Weather patterns suggest a high risk of corn borer infestation. Scout fields for signs of damage and prepare for pesticide application if necessary.',
    timestamp: formatISO(subDays(new Date(), 3)),
    source: 'AI',
  },
  {
    id: 'advisory-3',
    title: 'Harvesting Time',
    message: 'Advisor check confirms your cotton is ready for the first picking. Schedule harvesting within the next 5-7 days for optimal quality.',
    timestamp: formatISO(subDays(new Date(), 5)),
    source: 'Advisor',
  },
];
