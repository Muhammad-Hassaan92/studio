'use client';

import Image from "next/image";
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from '@/components/ui/skeleton';
import { Crop, Farm } from '@/lib/types';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Droplets, Thermometer, BarChart, Leaf } from "lucide-react";

const getHealthStatusColor = (status: string) => {
  switch (status) {
    case "Healthy":
      return "text-primary";
    case "Needs Attention":
      return "text-yellow-500";
    case "Critical":
      return "text-destructive";
    default:
      return "text-muted-foreground";
  }
};

const getProgressColorClass = (value: number) => {
  if (value < 40) return "bg-destructive";
  if (value < 60) return "bg-yellow-500";
  return "bg-primary";
};

export default function HealthPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const farmsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user]);
  const { data: farms } = useCollection<Farm>(farmsQuery);

  const farmIds = useMemoFirebase(() => farms?.map(f => f.id) || [], [farms]);

  const cropsQuery = useMemoFirebase(() => {
    if (farmIds.length === 0) return null;
    return query(collection(firestore, 'crops'), where('farmId', 'in', farmIds));
  }, [firestore, farmIds]);
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const getImageForCrop = (cropType: string) => {
    const id = `${cropType.toLowerCase().replace(' ', '-')}-field`;
    return PlaceHolderImages.find(img => img.id === id) || PlaceHolderImages.find(img => img.id === 'corn-field');
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Crop Health</h1>
        <p className="text-muted-foreground">A detailed look at the health and conditions of your crops.</p>
      </div>
      {isLoadingCrops ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}
        </div>
      ) : crops && crops.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {crops.map(crop => {
            const cropImage = getImageForCrop(crop.type);
            return (
              <Card key={crop.id} className="overflow-hidden">
                {cropImage && (
                  <div className="aspect-video overflow-hidden">
                    <Image
                      src={cropImage.imageUrl}
                      alt={cropImage.description}
                      data-ai-hint={cropImage.imageHint}
                      width={400}
                      height={225}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-headline text-2xl">{crop.type}</CardTitle>
                    <div className={`flex items-center gap-2 font-semibold ${getHealthStatusColor(crop.healthStatus)}`}>
                      <Leaf className="h-5 w-5" />
                      <span>{crop.healthStatus}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Droplets className="h-4 w-4" />
                        <span>Soil Moisture</span>
                      </div>
                      <span className="font-semibold">{crop.soilMoisture}%</span>
                    </div>
                    <Progress value={crop.soilMoisture} className="h-2" indicatorClassName={getProgressColorClass(crop.soilMoisture)} />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Thermometer className="h-4 w-4" />
                        <span>Temperature</span>
                      </div>
                      <span className="font-semibold">{crop.temperature}°C</span>
                    </div>
                    <Progress value={(crop.temperature / 40) * 100} className="h-2" indicatorClassName={getProgressColorClass((crop.temperature / 40) * 100)} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BarChart className="h-4 w-4" />
                        <span>Yield Estimate</span>
                      </div>
                      <span className="font-semibold">{crop.yieldEstimate} t/ha</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No crops found. Add a crop to get started.</p>
            </CardContent>
          </Card>
        )
      }
    </div>
  );
}