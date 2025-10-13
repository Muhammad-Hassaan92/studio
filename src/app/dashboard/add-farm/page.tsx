'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, GeoPoint } from 'firebase/firestore';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '300px',
  borderRadius: '0.5rem',
};

const center = {
  lat: 30.3753, // Default to Pakistan
  lng: 69.3451,
};

const libraries: "places"[] = ['places'];

export default function AddFarmPage() {
  const router = useRouter();
  const getFirestore = useFirestore;
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [farmName, setFarmName] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationMethod, setIrrigationMethod] = useState('');
  const [area, setArea] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(null);

  const { isLoaded: isMapLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  const onMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setMarkerPosition({
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      });
    }
  };

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    const firestore = getFirestore();

    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add a farm.' });
      return;
    }
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database is not ready. Please try again in a moment.' });
      return;
    }
    if (!markerPosition) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select a location on the map.' });
        return;
    }
    setIsLoading(true);

    try {
      const farmsCollection = collection(firestore, 'farms');
      const farmData: any = {
        ownerId: user.uid,
        name: farmName,
        soilType,
        irrigationMethod,
        area: parseFloat(area),
        location: {
          coordinates: new GeoPoint(markerPosition.lat, markerPosition.lng),
          address: 'User-selected location', // Placeholder, could be reverse-geocoded
        },
        createdAt: serverTimestamp(),
      };
      
      addDocumentNonBlocking(farmsCollection, farmData);

      toast({ title: 'Farm Added!', description: `${farmName} has been successfully added.` });
      router.push('/dashboard/farm');

    } catch (error: any) {
      console.error('Add Farm Error:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Add Farm',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/dashboard/farm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to My Farms
        </Link>
      </Button>
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Add a New Farm</CardTitle>
          <CardDescription>Enter the details of your new farm and select its location on the map.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddFarm} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="farm-name">Farm Name</Label>
              <Input id="farm-name" placeholder="e.g., Khan's Greenfield" required value={farmName} onChange={(e) => setFarmName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="area">Area (acres)</Label>
                <Input id="area" type="number" placeholder="e.g., 50" required value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="soil-type">Soil Type</Label>
                <Input id="soil-type" placeholder="e.g., Loam" required value={soilType} onChange={(e) => setSoilType(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="irrigation-method">Irrigation Method</Label>
              <Input id="irrigation-method" placeholder="e.g., Drip Irrigation" required value={irrigationMethod} onChange={(e) => setIrrigationMethod(e.target.value)} />
            </div>
            
            <div className="space-y-2">
              <Label>Farm Location</Label>
              <div style={mapContainerStyle} className="bg-muted rounded-md">
                {isMapLoaded ? (
                  <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={center}
                    zoom={5}
                    onClick={onMapClick}
                  >
                    {markerPosition && <Marker position={markerPosition} />}
                  </GoogleMap>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading Map...
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Click on the map to pin your farm's location.</p>
            </div>

            <Button type="submit" className="w-full font-bold" disabled={isLoading || isUserLoading || !isMapLoaded}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Farm
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
