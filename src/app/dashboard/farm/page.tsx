import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockCrops, mockFarms } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { MapPin, Droplets, Thermometer, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";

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
  const farm = mockFarms[0];
  const crops = mockCrops.filter(c => c.farmId === farm.id);
  const mapImage = PlaceHolderImages.find(img => img.id === 'farm-map');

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
              {crops.map((crop) => (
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
                    {format(parseISO(crop.nextIrrigationDue), 'MMM dd')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
