import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockCrops } from "@/lib/data";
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

const getProgressColor = (value: number) => {
  if (value < 40) return "bg-destructive";
  if (value < 60) return "bg-yellow-500";
  return "bg-primary";
};

export default function HealthPage() {
  const getImageForCrop = (cropType: string) => {
    const id = `${cropType.toLowerCase()}-field`;
    return PlaceHolderImages.find(img => img.id === id);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Crop Health</h1>
        <p className="text-muted-foreground">A detailed look at the health and conditions of your crops.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {mockCrops.map(crop => {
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
                  <Progress value={crop.soilMoisture} indicatorClassName={getProgressColor(crop.soilMoisture)} />
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Thermometer className="h-4 w-4" />
                      <span>Temperature</span>
                    </div>
                    <span className="font-semibold">{crop.temperature}°C</span>
                  </div>
                  <Progress value={(crop.temperature / 40) * 100} indicatorClassName={getProgressColor((crop.temperature / 40) * 100)} />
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
    </div>
  );
}
