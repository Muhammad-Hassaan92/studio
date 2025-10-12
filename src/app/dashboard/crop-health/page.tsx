
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { addDoc, collection, serverTimestamp, query, where } from 'firebase/firestore';
import { Loader2, Upload, Leaf, ShieldCheck, Microscope } from 'lucide-react';
import { diagnoseCropHealth, DiagnoseCropHealthOutput } from '@/ai/flows/diagnose-crop-health';
import Image from 'next/image';
import { Crop, Farm } from '@/lib/types';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { fileToBase64 } from '@/lib/utils';

export default function CropHealthPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [selectedFarm, setSelectedFarm] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<DiagnoseCropHealthOutput | null>(null);

  const farmsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const cropsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedFarm) return null;
    return query(collection(firestore, `farms/${selectedFarm}/crops`));
  }, [firestore, selectedFarm]);  
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const handleFarmChange = (farmId: string) => {
    setSelectedFarm(farmId);
    setSelectedCrop('');
    setAnalysisResult(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAnalysisResult(null);
    }
  };

  const handleAnalysis = async () => {
    if (!selectedCrop || !imageFile || !user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please select a farm, a crop, and upload an image.',
      });
      return;
    }
    
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const imageData = await fileToBase64(imageFile);

      const selectedCropName = crops?.find(c => c.id === selectedCrop)?.cropName || '';
      const result = await diagnoseCropHealth({ 
        cropType: selectedCropName, 
        imageData,
        mimeType: imageFile.type
      });
      setAnalysisResult(result);

      // Upload image to storage AFTER analysis to get a URL for the report
      const storage = getStorage();
      const timestamp = Date.now();
      const storagePath = `crop-health/${user.uid}/${timestamp}-${imageFile.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadResult = await uploadBytes(storageRef, imageFile);
      const imageUrl = await getDownloadURL(uploadResult.ref);

      const resultsCollection = collection(firestore, 'cropHealthResults');
      await addDoc(resultsCollection, {
        userId: user.uid,
        farmId: selectedFarm,
        cropId: selectedCrop,
        cropName: selectedCropName,
        imageUrl, // Now this is the public URL
        disease: result.disease,
        confidence: result.confidence,
        advice: result.advice,
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'Analysis Complete',
        description: `Detected: ${result.disease}`,
      });

    } catch (error: any) {
      console.error("Analysis failed:", error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const isDataLoading = isUserLoading || isLoadingFarms;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Crop Health Analysis</h1>
        <p className="text-muted-foreground">Upload an image of a crop to get an AI-powered health diagnosis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
          <CardHeader>
            <CardTitle>1. Select Farm, Crop & Upload Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="farm-select">Select Farm</Label>
                  <SkeletonLoader isLoading={isDataLoading} className="h-10 w-full">
                    <Select value={selectedFarm} onValueChange={handleFarmChange} disabled={isDataLoading}>
                      <SelectTrigger id="farm-select">
                        <SelectValue placeholder="Choose a farm..." />
                      </SelectTrigger>
                      <SelectContent>
                        {farms && farms.length > 0 ? (
                          farms.map((farm) => (
                            <SelectItem key={farm.id} value={farm.id}>{farm.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-farms" disabled>No farms found. Add one on the 'My Farm' page.</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </SkeletonLoader>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crop-select">Select Crop</Label>
                   <SkeletonLoader isLoading={isLoadingCrops} className="h-10 w-full">
                    <Select value={selectedCrop} onValueChange={setSelectedCrop} disabled={!selectedFarm || isLoadingCrops}>
                      <SelectTrigger id="crop-select">
                        <SelectValue placeholder="Choose a crop..." />
                      </SelectTrigger>
                      <SelectContent>
                        {crops && crops.length > 0 ? (
                          crops.map((crop) => (
                            <SelectItem key={crop.id} value={crop.id}>{crop.cropName}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-crops" disabled>
                            {selectedFarm ? 'No crops on this farm.' : 'Select a farm first.'}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </SkeletonLoader>
                </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image-upload">Upload Crop Image</Label>
              <div className="flex items-center justify-center w-full">
                <label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Selected crop" width={150} height={150} className="object-contain max-h-48 rounded-md" />
                        ) : (
                            <>
                                <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP</p>
                            </>
                        )}
                    </div>
                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              </div> 
            </div>
            
            <Button onClick={handleAnalysis} disabled={isLoading || isDataLoading || !selectedCrop || !imageFile} className="w-full font-bold">
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</>
              ) : (
                'Analyze Crop Health'
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle>2. AI Diagnosis Result</CardTitle>
          </CardHeader>
          <CardContent className="min-h-[300px] flex items-center justify-center">
            {isLoading ? (
                <div className="text-center space-y-2">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">AI is analyzing the image...</p>
                </div>
            ) : analysisResult ? (
              <div className="space-y-6 text-center">
                  <div className={`mx-auto w-fit p-3 rounded-full ${analysisResult.disease === 'Healthy' ? 'bg-green-100' : 'bg-destructive/10'}`}>
                      <Leaf className={`h-10 w-10 ${analysisResult.disease === 'Healthy' ? 'text-green-600' : 'text-destructive'}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="text-2xl font-bold font-headline">{analysisResult.disease}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className="text-lg font-semibold">{analysisResult.confidence}</p>
                  </div>
                  <div className="text-left bg-muted/50 p-4 rounded-md">
                    <h4 className="font-semibold flex items-center gap-2"><Microscope size={16}/> AI-Generated Advice</h4>
                    <p className="text-sm text-muted-foreground mt-2">{analysisResult.advice}</p>
                  </div>
              </div>
            ) : (
                <div className="text-center text-muted-foreground space-y-2">
                    <ShieldCheck className="h-8 w-8 mx-auto" />
                    <p>Your analysis results will appear here.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
