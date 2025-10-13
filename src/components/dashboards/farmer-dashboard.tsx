'use client';

import { useMemo, useState, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { User } from 'firebase/auth';
import Link from "next/link";
import { PlusCircle, Tractor, Thermometer, Umbrella, Bug } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { UserProfile, Farm } from '@/lib/types';
import { getWeatherForCity } from '@/app/actions/get-weather';
import { summarizeWeatherRisk } from '@/ai/flows/summarize-weather-risk';
import { Button } from '@/components/ui/button';
import { collection, query, where } from 'firebase/firestore';

interface FarmerDashboardProps {
  user: User;
  userProfile: UserProfile;
}

export function FarmerDashboard({ user, userProfile }: FarmerDashboardProps) {
  const [weather, setWeather] = useState<{temp: number; feels_like: number; rain_chance: number} | null>(null);
  const [aiRisk, setAiRisk] = useState<{ riskLevel: string; advice: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const farmCity = userProfile?.city || "Lahore";
  const primaryCrop = "Wheat"; // Placeholder

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      const weatherData = await getWeatherForCity(farmCity);
      if (weatherData) {
        setWeather(weatherData);
        try {
          const riskData = await summarizeWeatherRisk({ 
            weatherSummary: weatherData.weatherSummary, 
            primaryCrop 
          });
          setAiRisk(riskData);
        } catch (e) {
            console.error("AI Risk summary failed", e)
        }
      }
      setIsLoading(false);
    }
    if(farmCity){
        fetchData();
    }
  }, [farmCity, primaryCrop]);
  
  if (!userProfile) { 
    return (
       <div className="flex flex-col items-center justify-center gap-6 rounded-lg border-2 border-dashed p-12 text-center" style={{ minHeight: 'calc(100vh - 200px)'}}>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Tractor className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="font-headline text-2xl font-bold">Welcome to Your Farm Dashboard</h2>
          <p className="text-muted-foreground">
            You haven't added any farms yet. Get started by adding your first one.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/dashboard/add-farm">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add Your First Farm
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
       <Card className="h-full md:h-[30vh] max-h-[220px] md:max-h-[200px] overflow-hidden">
        <SkeletonLoader isLoading={isLoading} className="h-full w-full">
            <CardHeader>
                <CardTitle className="font-headline text-3xl font-bold tracking-tight">Welcome, {user?.displayName?.split(' ')[0] || 'Farmer'}!</CardTitle>
                <CardDescription className="text-muted-foreground">Here’s your farm's summary for today in {farmCity}.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <Thermometer className="h-8 w-8 text-primary shrink-0" />
                  <div>
                      <p className="text-sm font-medium text-muted-foreground">Temperature</p>
                      <p className="text-2xl font-bold">{weather ? `${weather.temp}°C` : '--'}</p>
                  </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <Umbrella className="h-8 w-8 text-primary shrink-0" />
                  <div>
                      <p className="text-sm font-medium text-muted-foreground">Rain Chance</p>
                      <p className="text-2xl font-bold">{weather ? `${weather.rain_chance}%` : '--'}</p>
                  </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800">
                  <Bug className="h-8 w-8 shrink-0" />
                  <div>
                      <p className="text-sm font-medium">Pest Alert</p>
                      <p className="text-lg font-bold">No Pests</p>
                  </div>
              </div>
            </CardContent>
        </SkeletonLoader>
      </Card>
      
       <div className="flex flex-col items-center justify-center gap-6 rounded-lg border-2 border-dashed p-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Tractor className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-2">
            <h2 className="font-headline text-2xl font-bold">Your Dashboard is Ready</h2>
            <p className="text-muted-foreground">
                Start by adding your first farm to unlock all features.
            </p>
            </div>
            <Button asChild size="lg">
            <Link href="/dashboard/add-farm">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add Farm
            </Link>
            </Button>
        </div>
    </div>
  );
}
