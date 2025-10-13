
'use client';

import { useMemo, useState, useEffect } from 'react';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useMemoFirebase } from '@/firebase/hooks/use-memo-firebase';
import { useUser, useFirestore } from '@/firebase/provider';
import { User } from 'firebase/auth';
import { collection, query, where, collectionGroup } from 'firebase/firestore';
import Link from "next/link";
import { PlusCircle, Tractor, Thermometer, Umbrella, Bug } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { UserProfile, Farm, WithId } from '@/lib/types';
import { getWeatherForCity } from '@/app/actions/get-weather';

interface FarmerDashboardProps {
  user: User;
  userProfile: UserProfile;
}

export function FarmerDashboard({ user, userProfile }: FarmerDashboardProps) {
  const { isUserLoading } = useUser();
  const firestore = useFirestore();

  const [weather, setWeather] = useState<{temp: number; feels_like: number; rain_chance: number} | null>(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState(true);
  
  const farmCity = userProfile?.city || 'your area';

  useEffect(() => {
    if (userProfile?.city) {
      setIsWeatherLoading(true);
      getWeatherForCity(userProfile.city)
        .then(data => {
          setWeather(data);
        })
        .finally(() => {
          setIsWeatherLoading(false);
        });
    } else {
        setIsWeatherLoading(false);
    }
  }, [userProfile?.city]);
  
  const farmsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user?.uid]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const isLoading = isLoadingFarms || isUserLoading || isWeatherLoading;

  if (isLoading) {
      return (
          <div className="flex flex-col gap-8">
            <SkeletonLoader isLoading className="h-24 w-full" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
            </div>
          </div>
      )
  }

  if (!farms || farms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 rounded-lg border-2 border-dashed p-12 text-center">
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
    <div className="flex flex-col gap-8">
      <Card className="max-h-[30vh] overflow-hidden">
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
              <h1 className="font-headline text-3xl font-bold tracking-tight">Welcome, {user?.displayName?.split(' ')[0] || 'Farmer'}!</h1>
              <p className="text-muted-foreground">Here’s your farm's summary for today in {farmCity}.</p>
          </div>
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <div className="flex items-center gap-4 p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
                  <Bug className="h-8 w-8 shrink-0" />
                  <div>
                      <p className="text-sm font-medium">Pest Alert</p>
                      <p className="text-lg font-bold">High Risk</p>
                  </div>
              </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
