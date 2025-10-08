
'use client';

import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collectionGroup, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from '@/components/ui/skeleton';
import { Crop } from '@/lib/types';
import { Leaf, Droplets } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from 'react';

const getHealthColor = (yieldEst: number) => {
  if (yieldEst > 8) return "hsl(var(--primary))";
  if (yieldEst > 5) return "hsl(var(--chart-2))";
  return "hsl(var(--destructive))";
};

export default function HealthPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const cropsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user || !firestore) return null;
    return query(collectionGroup(firestore, 'crops'), where('ownerId', '==', user.uid));
  }, [firestore, user, isUserLoading]);
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const chartData = useMemo(() => {
    return crops?.map(crop => ({
      name: crop.cropName,
      yield: crop.yieldEstimate,
      fill: getHealthColor(crop.yieldEstimate),
    })) || [];
  }, [crops]);

  const isLoading = isLoadingCrops || isUserLoading;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Crop Health & Yield</h1>
        <p className="text-muted-foreground">A detailed look at the health and estimated yield of your crops.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Yield Estimate Overview</CardTitle>
          <CardDescription>Estimated yield (in tons per hectare) for each crop you are managing.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[400px] w-full" />
          ) : crops && crops.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} label={{ value: 'Yield (t/ha)', angle: -90, position: 'insideLeft', style: {textAnchor: 'middle', fill: '#888'} }} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--muted))'}}
                  contentStyle={{background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))'}} 
                />
                <Bar dataKey="yield" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No crop data available to display chart.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      ) : crops && crops.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {crops.map(crop => {
            return (
              <Card key={crop.id}>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{crop.cropName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Leaf className="h-4 w-4" />
                      <span>Yield Estimate</span>
                    </div>
                    <span className="font-semibold">{crop.yieldEstimate} t/ha</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Droplets className="h-4 w-4" />
                      <span>Irrigation</span>
                    </div>
                    <span className="font-semibold">{crop.irrigationFrequency}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No crops found. Add a crop from the 'My Farm' page to see its health data.</p>
            </CardContent>
          </Card>
        )
      }
    </div>
  );
}
