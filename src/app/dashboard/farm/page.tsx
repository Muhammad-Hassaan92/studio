
'use client';

import Image from "next/image";
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Farm, Crop } from '@/lib/types';
import { MapPin, Droplets, Thermometer, Calendar } from "lucide-react";
import { format } from "date-fns";

const getHealthStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "Healthy":
      return "default";
    case "Needs Attention":
      return "secondary";
    case "Critical":
      return "destructive";
    default:
      return "outline";
  }
};

export default function FarmPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const farmsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const farm = farms?.[0];

  const cropsQuery = useMemoFirebase(() => {
    if (!farm) return null;
    return query(collection(firestore, 'crops'), where('farmId', '==', farm.id));
  }, [firestore, farm]);
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const mapImage = PlaceHolderImages.find(img => img.id === 'farm-map');

  if (isLoadingFarms || !farms) {
    return (
        <div className="flex flex-col gap-8">
            <Skeleton className="h-8 w-1/3" />
            <div className="grid gap-6 lg:grid-cols-3">
                <Skeleton className="lg:col-span-1 h-64" />
                <Skeleton className="lg:col-span-2 h-64" />
            </div>
            <Skeleton className="h-80" />
        </div>
    )
  }

  if (!farm) {
      return (
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">My Farm</h1>
            <p className="text-muted-foreground mt-4">You have not added any farms yet. Please add a farm to see its details.</p>
          </div>
      )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">{farm.name}</h1>
        <p className="text-muted-foreground">Detailed overview of your farm and crops.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-headline">Farm Details</CardTitle>
            <CardDescription>Key information about {farm.name}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start">
              <MapPin className="mr-3 mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-medium">Location</p>
                <p className="text-sm text-muted-foreground">{farm.location.lat.toFixed(4)}, {farm.location.lng.toFixed(4)}</p>
              </div>
            </div>
            <div className="flex items-start">
              <span className="mr-3 mt-1 text-xl shrink-0">🌱</span>
              <div>
                <p className="font-medium">Soil Type</p>
                <p className="text-sm text-muted-foreground">{farm.soilType}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Droplets className="mr-3 mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-medium">Irrigation Method</p>
                <p className="text-sm text-muted-foreground">{farm.irrigationMethod}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Field Map</CardTitle>
            <CardDescription>Visual representation of your fields.</CardDescription>
          </CardHeader>
          <CardContent>
            {mapImage && (
              <div className="aspect-video w-full overflow-hidden rounded-lg border">
                <Image
                  src={mapImage.imageUrl}
                  alt={mapImage.description}
                  data-ai-hint={mapImage.imageHint}
                  width={800}
                  height={450}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Crops</CardTitle>
          <CardDescription>Status and metrics for all crops on {farm.name}.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingCrops ? <Skeleton className="h-40 w-full" /> :
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crop Type</TableHead>
                <TableHead className="text-center">Health Status</TableHead>
                <TableHead className="text-right">Moisture</TableHead>
                <TableHead className="text-right">Temperature</TableHead>
                <TableHead className="text-right">Yield Est.</TableHead>
                <TableHead className="text-right">Next Irrigation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crops && crops.map((crop) => (
                <TableRow key={crop.id}>
                  <TableCell className="font-medium">{crop.type}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={getHealthStatusBadgeVariant(crop.healthStatus)}>{crop.healthStatus}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    {crop.soilMoisture}%
                  </TableCell>
                  <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                    <Thermometer className="h-4 w-4 text-muted-foreground" />
                    {crop.temperature}°C
                  </TableCell>
                  <TableCell className="text-right font-mono">{crop.yieldEstimate} t/ha</TableCell>
                  <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {crop.nextIrrigationDue && format(new Date(crop.nextIrrigationDue.seconds * 1000), 'MMM dd')}
                  </TableCell>
                </TableRow>
              ))}
              {!crops?.length && <TableRow><TableCell colSpan={6} className="text-center">No crops added yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
          }
        </CardContent>
      </Card>
    </div>
  );
}
