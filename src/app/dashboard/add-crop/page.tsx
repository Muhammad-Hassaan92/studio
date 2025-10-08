
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, query, where, Timestamp } from 'firebase/firestore';
import { Loader2, ArrowLeft, CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { Farm } from '@/lib/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AddCropPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [selectedFarmId, setSelectedFarmId] = useState(searchParams.get('farmId') || '');
  const [cropName, setCropName] = useState('');
  const [plantingDate, setPlantingDate] = useState<Date | undefined>();
  const [expectedHarvest, setExpectedHarvest] = useState<Date | undefined>();
  const [yieldEstimate, setYieldEstimate] = useState('');
  const [irrigationFrequency, setIrrigationFrequency] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const farmsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user, isUserLoading]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
      return;
    }
    if (!selectedFarmId) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select a farm.' });
        return;
    }
    if (!plantingDate || !expectedHarvest) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select both planting and harvest dates.' });
        return;
    }
    setIsLoading(true);

    try {
      const cropsCollection = collection(firestore, `farms/${selectedFarmId}/crops`);
      const cropData = {
        farmId: selectedFarmId,
        ownerId: user.uid,
        cropName,
        plantingDate: Timestamp.fromDate(plantingDate),
        expectedHarvest: Timestamp.fromDate(expectedHarvest),
        yieldEstimate: parseFloat(yieldEstimate),
        irrigationFrequency,
        createdAt: serverTimestamp(),
      };
      
      await addDocumentNonBlocking(cropsCollection, cropData);

      toast({ title: 'Crop Added!', description: `${cropName} has been successfully added to your farm.` });
      router.push('/dashboard/farm');

    } catch (error: any) {
      console.error('Add Crop Error:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Add Crop',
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
          <CardTitle className="font-headline text-2xl">Add a New Crop</CardTitle>
          <CardDescription>Enter the details for a new crop on one of your farms.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCrop} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="farm">Farm</Label>
              <Select onValueChange={setSelectedFarmId} defaultValue={selectedFarmId} required>
                <SelectTrigger id="farm" disabled={isLoadingFarms || !user}>
                  <SelectValue placeholder="Select a farm..." />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingFarms || isUserLoading ? <SelectItem value="loading" disabled>Loading farms...</SelectItem> :
                   farms?.map(farm => <SelectItem key={farm.id} value={farm.id}>{farm.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="crop-name">Crop Name</Label>
              <Input id="crop-name" placeholder="e.g., Wheat" required value={cropName} onChange={(e) => setCropName(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Planting Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !plantingDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {plantingDate ? format(plantingDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={plantingDate} onSelect={setPlantingDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
               <div className="space-y-2">
                <Label>Expected Harvest Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !expectedHarvest && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expectedHarvest ? format(expectedHarvest, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={expectedHarvest} onSelect={setExpectedHarvest} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="yield-estimate">Yield Estimate (t/ha)</Label>
                    <Input id="yield-estimate" type="number" placeholder="e.g., 5.5" required value={yieldEstimate} onChange={(e) => setYieldEstimate(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="irrigation-frequency">Irrigation Frequency</Label>
                    <Input id="irrigation-frequency" placeholder="e.g., Weekly" required value={irrigationFrequency} onChange={(e) => setIrrigationFrequency(e.target.value)} />
                </div>
            </div>

            <Button type="submit" className="w-full font-bold" disabled={isLoading || isLoadingFarms || isUserLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Crop
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
