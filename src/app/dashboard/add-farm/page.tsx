
'use client';

import { useState, useCallback } from 'react';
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
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '0.5rem',
};

const defaultCenter = {
  lat: 30.3753,
  lng: 69.3451, // Centered on Pakistan
};

export default function AddFarmPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [farmName, setFarmName] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationMethod, setIrrigationMethod] = useState('');
  const [area, setArea] = useState('');
  const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const onMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setMarkerPosition(e.latLng.toJSON());
    }
  };

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add a farm.' });
      return;
    }
    if (!markerPosition) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select a location on the map.' });
      return;
    }
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database is not ready. Please try again in a moment.' });
      return;
    }
    setIsLoading(true);

    try {
      const farmsCollection = collection(firestore, 'farms');
      const farmData = {
        ownerId: user.uid,
        name: farmName,
        soilType,
        irrigationMethod,
        area: parseFloat(area),
        location: {
          coordinates: new GeoPoint(markerPosition.lat, markerPosition.lng),
          address: "Address will be here", // Placeholder for reverse geocoding
        },
        createdAt: serverTimestamp(),
      };
      
      await addDocumentNonBlocking(farmsCollection, farmData);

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
      <Card className="w-full max-w-4xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Add a New Farm</CardTitle>
          <CardDescription>Enter the details of your new farm and select its location on the map.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddFarm} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="farm-name">Farm Name</Label>
                <Input id="farm-name" placeholder="e.g., Khan's Greenfield" required value={farmName} onChange={(e) => setFarmName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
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
              <Button type="submit" className="w-full font-bold" disabled={isLoading || !firestore}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Farm
              </Button>
            </div>
            <div className='space-y-2'>
              <Label>Farm Location</Label>
              <p className="text-sm text-muted-foreground">Click on the map to place a pin for your farm's location.</p>
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={defaultCenter}
                  zoom={5}
                  onClick={onMapClick}
                >
                  {markerPosition && <Marker position={markerPosition} />}
                </GoogleMap>
              ) : (
                <div style={containerStyle} className="flex items-center justify-center bg-muted rounded-lg">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
