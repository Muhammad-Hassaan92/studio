
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where, collectionGroup, Query } from 'firebase/firestore';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from '@/components/ui/skeleton';
import { Farm, Crop } from '@/lib/types';
import { MapPin, Droplets, ExternalLink, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  minHeight: '300px',
  borderRadius: '0.5rem',
};

export default function FarmPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [selectedFarmId, setSelectedFarmId] = useState<string | null>(null);

  const farmsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user || !firestore) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user, isUserLoading]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const cropsQuery = useMemoFirebase(() => {
    if (
      isUserLoading ||
      !user ||
      !user.uid ||
      !firestore ||
      !selectedFarmId // ✅ added this check
    )
      return null;
  
    return query(collection(firestore, `farms/${selectedFarmId}/crops`));
  }, [firestore, user, isUserLoading, selectedFarmId]);
  
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const selectedFarm = useMemo(() => {
    if (farms && farms.length > 0) {
      if (selectedFarmId) {
        return farms.find(f => f.id === selectedFarmId) || farms[0];
      }
      return farms[0];
    }
    return null;
  }, [farms, selectedFarmId]);

  // Effect to set initial selected farm
  useEffect(() => {
    if (farms && farms.length > 0 && !selectedFarmId) {
      setSelectedFarmId(farms[0].id);
    }
  }, [farms, selectedFarmId]);
  
  const center = useMemo(() => {
    if (selectedFarm?.location?.coordinates) {
      return { lat: selectedFarm.location.coordinates.latitude, lng: selectedFarm.location.coordinates.longitude };
    }
    return { lat: 30.3753, lng: 69.3451 }; // Default to Pakistan
  }, [selectedFarm]);

  if (isLoadingFarms || isUserLoading) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton className="h-8 w-1/3" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="lg:col-span-1 h-96" />
          <Skeleton className="lg:col-span-2 h-96" />
        </div>
      </div>
    );
  }

  if (!farms || farms.length === 0) {
    return (
      <Card className="text-center">
        <CardHeader>
          <CardTitle className="font-headline">No Farms Found</CardTitle>
          <CardDescription>You haven't added any farms yet. Get started by adding your first one!</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/dashboard/add-farm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Your First Farm
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">My Farms</h1>
        <p className="text-muted-foreground">Select a farm to view its details and manage crops.</p>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Your Farms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {farms.map(farm => (
                  <Button 
                    key={farm.id} 
                    variant={selectedFarm?.id === farm.id ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setSelectedFarmId(farm.id)}
                  >
                    {farm.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
           {selectedFarm && <Card>
              <CardHeader>
                <CardTitle className="font-headline">{selectedFarm.name}</CardTitle>
                <CardDescription>Key information about this farm.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedFarm.location && selectedFarm.location.coordinates && (
                <div className="flex items-start">
                  <MapPin className="mr-3 mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Location</p>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${selectedFarm.location.coordinates.latitude},${selectedFarm.location.coordinates.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      View on Map <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                )}
                 <div className="flex items-start">
                  <span className="mr-3 mt-1 text-xl shrink-0">🌱</span>
                  <div>
                    <p className="font-medium">Soil Type</p>
                    <p className="text-sm text-muted-foreground">{selectedFarm.soilType}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Droplets className="mr-3 mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Irrigation</p>
                    <p className="text-sm text-muted-foreground">{selectedFarm.irrigationMethod}</p>
                  </div>
                </div>
              </CardContent>
            </Card>}
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Farm Map</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoaded ? (
              <div style={mapContainerStyle}>
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={center}
                  zoom={14}
                >
                  {farms.map(farm => (
                    farm.location && farm.location.coordinates &&
                    <Marker 
                      key={farm.id}
                      position={{ lat: farm.location.coordinates.latitude, lng: farm.location.coordinates.longitude }}
                      onClick={() => setSelectedFarmId(farm.id)}
                      title={farm.name}
                    />
                  ))}
                </GoogleMap>
              </div>
            ) : (
              <Skeleton style={mapContainerStyle} />
            )}
          </CardContent>
        </Card>
      </div>
      
      {selectedFarm && <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle className="font-headline">Crops on {selectedFarm.name}</CardTitle>
                <CardDescription>Status and metrics for all crops on this farm.</CardDescription>
            </div>
            <Button asChild size="sm">
                <Link href={`/dashboard/add-crop?farmId=${selectedFarm.id}`}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Crop
                </Link>
            </Button>
        </CardHeader>
        <CardContent>
          {isLoadingCrops ? <Skeleton className="h-40 w-full" /> :
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crop Name</TableHead>
                <TableHead>Planting Date</TableHead>
                <TableHead>Expected Harvest</TableHead>
                <TableHead>Yield Estimate</TableHead>
                <TableHead>Irrigation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crops && crops.map((crop) => (
                <TableRow key={crop.id}>
                  <TableCell className="font-medium">{crop.cropName}</TableCell>
                  <TableCell>{crop.plantingDate && format(new Date(crop.plantingDate.seconds * 1000), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{crop.expectedHarvest && format(new Date(crop.expectedHarvest.seconds * 1000), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{crop.yieldEstimate} t/ha</TableCell>
                  <TableCell>{crop.irrigationFrequency}</TableCell>
                </TableRow>
              ))}
              {!crops?.length && <TableRow><TableCell colSpan={5} className="text-center h-24">No crops added to this farm yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
          }
        </CardContent>
      </Card>}
    </div>
  );
}
