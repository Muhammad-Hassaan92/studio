'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AddFarmPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [farmName, setFarmName] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationMethod, setIrrigationMethod] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    const getFirestore = useFirestore;
    const firestore = getFirestore();

    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add a farm.' });
      return;
    }
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database is not ready. Please try again in a moment.' });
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
        city: city,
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
          <CardDescription>Enter the details of your new farm.</CardDescription>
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
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="e.g., Lahore" required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="soil-type">Soil Type</Label>
                <Input id="soil-type" placeholder="e.g., Loam" required value={soilType} onChange={(e) => setSoilType(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="irrigation-method">Irrigation Method</Label>
                <Input id="irrigation-method" placeholder="e.g., Drip Irrigation" required value={irrigationMethod} onChange={(e) => setIrrigationMethod(e.target.value)} />
              </div>
            </div>

            <Button type="submit" className="w-full font-bold" disabled={isLoading || isUserLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Farm
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
