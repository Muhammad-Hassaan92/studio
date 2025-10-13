'use client';

import { useMemo, useState, useEffect } from 'react';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useMemoFirebase } from '@/firebase/hooks/use-memo-firebase';
import { useUser, useFirestore } from '@/firebase/provider';
import { User } from 'firebase/auth';
import { collection, query, where, collectionGroup, limit } from 'firebase/firestore';
import Link from "next/link";
import { ArrowUpRight, Droplets, Leaf, MessageSquare, AlertTriangle, BarChart as BarChartIcon, PlusCircle, Tractor, Thermometer, Umbrella, Bug } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { UserProfile, Farm, Crop, IrrigationAlert, Advisory, WithId } from '@/lib/types';
import { StaggeredList } from '@/components/StaggeredList';
import { getWeatherForCity } from '@/app/actions/get-weather';


const chartData = [
  { month: "January", yield: 186 },
  { month: "February", yield: 305 },
  { month: "March", yield: 237 },
  { month: "April", yield: 273 },
  { month: "May", yield: 209 },
  { month: "June", yield: 214 },
];

const chartConfig = {
  yield: {
    label: "Yield (tons)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

const getHealthStatusColor = (status?: string) => {
  switch (status) {
    case "Healthy":
      return "text-green-600 dark:text-green-400";
    case "Needs Attention":
      return "text-yellow-600 dark:text-yellow-400";
    case "Critical":
      return "text-red-600 dark:text-red-400";
    default:
      return "text-muted-foreground";
  }
};

const getAlertSeverityColor = (severity: string) => {
  switch (severity) {
    case "High":
      return "text-red-500";
    case "Medium":
      return "text-yellow-500";
    case "Low":
      return "text-blue-500";
    default:
      return "text-muted-foreground";
  }
};

interface FarmerDashboardProps {
  user: User;
  userProfile: UserProfile;
}

export function FarmerDashboard({ user, userProfile }: FarmerDashboardProps) {
  const { isUserLoading } = useUser();
  const firestore = useFirestore();

  const [weather, setWeather] = useState<{temp: number; feels_like: number; rain_chance: number} | null>(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState(true);
  
  useEffect(() => {
    if (userProfile?.city) {
      setIsWeatherLoading(true);
      getWeatherForCity(userProfile.city)
        .then(data => {
          setWeather(data);
        })
        .finally(() => {
          setIsWeatherLoading(false);
        });
    } else {
        setIsWeatherLoading(false);
    }
  }, [userProfile?.city]);
  
  const farmsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user?.uid]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const cropsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collectionGroup(firestore, 'crops'), where('ownerId', '==', user.uid));
  }, [firestore, user?.uid]);
  const { data: crops, isLoading: isLoadingCrops } = useCollection<Crop>(cropsQuery);

  const farmIds = useMemo(() => farms?.map(f => f.id) || [], [farms]);

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || isLoadingFarms || farmIds.length === 0) return null;
    return query(
      collection(firestore, 'alerts'),
      where('farmId', 'in', farmIds),
      limit(3)
    );
  }, [firestore, user?.uid, farmIds, isLoadingFarms]);
  const { data: alerts, isLoading: isLoadingAlerts } = useCollection<IrrigationAlert>(alertsQuery);

  const advisoriesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || isLoadingFarms || farmIds.length === 0) return null;
    return query(
      collection(firestore, 'advisories'),
      where('farmId', 'in', farmIds),
      limit(3)
    );
  }, [firestore, user?.uid, farmIds, isLoadingFarms]);
  const { data: advisories, isLoading: isLoadingAdvisories } = useCollection<Advisory>(advisoriesQuery);

  const sortedAlerts = useMemo(() => {
    if (!alerts) return [];
    return [...alerts].sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
  }, [alerts]);

  const sortedAdvisories = useMemo(() => {
    if (!advisories) return [];
    return [...advisories].sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
  }, [advisories]);

  const isLoading = isLoadingFarms || isUserLoading || isLoadingCrops || isLoadingAlerts || isLoadingAdvisories;

  if (isLoading) {
      return (
          <div className="flex flex-col gap-8">
            <div className="space-y-2">
              <SkeletonLoader isLoading className="h-8 w-1/2" />
              <SkeletonLoader isLoading className="h-4 w-3/4" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
              <SkeletonLoader isLoading className="h-28 w-full" />
            </div>
          </div>
      )
  }

  if (!farms || farms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 rounded-lg border-2 border-dashed p-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Tractor className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="font-headline text-2xl font-bold">Welcome to Your Farm Dashboard</h2>
          <p className="text-muted-foreground">
            You haven't added any farms yet. Get started by adding your first one.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/dashboard/add-farm">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add Your First Farm
          </Link>
        </Button>
      </div>
    );
  }

  const totalYield = (crops?.reduce((sum, crop) => sum + (crop.yieldEstimate || 0), 0) || 0).toFixed(1);
  const attentionCrops = crops?.filter(crop => crop.healthStatus !== 'Healthy').length || 0;
  const highSeverityAlerts = alerts?.filter(a => a.severity === 'High').length || 0;
  
  const farmCity = userProfile?.city || 'your area';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Welcome, {user?.displayName?.split(' ')[0] || 'Farmer'}!</h1>
        <p className="text-muted-foreground">Here’s a summary of your farm today in {farmCity}.</p>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="font-headline">Today's Weather</CardTitle>
          <CardDescription>
            Live conditions for {farmCity}.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 pt-0">
           <SkeletonLoader isLoading={isWeatherLoading} className="h-12 w-full flex items-center justify-between" showShimmer={false}>
            <div className="flex items-center gap-4">
              <Thermometer className="h-10 w-10 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Temperature</p>
                <p className="text-3xl font-bold">{weather ? `${weather.temp}°C` : '--'}</p>
                <p className="text-xs text-muted-foreground">Feels like {weather ? `${weather.feels_like}°C` : '--'}</p>
              </div>
            </div>
            <div className="h-12 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-4">
              <Umbrella className="h-10 w-10 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Rainfall Chance</p>
                <p className="text-3xl font-bold">{weather ? `${weather.rain_chance}%` : '--'}</p>
                <p className="text-xs text-muted-foreground">Next 24 hours</p>
              </div>
            </div>
          </SkeletonLoader>
        </CardContent>
      </Card>

      <StaggeredList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estimated Yield</CardTitle>
            <BarChartIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <SkeletonLoader isLoading={isLoadingCrops} className="h-8 w-24 mb-1">
              <div className="text-2xl font-bold">{totalYield} tons</div>
            </SkeletonLoader>
            <p className="text-xs text-muted-foreground">across {crops?.length || 0} crop types</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crops Needing Attention</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             <SkeletonLoader isLoading={isLoadingCrops} className="h-8 w-8 mb-1">
                <div className="text-2xl font-bold">{attentionCrops}</div>
             </SkeletonLoader>
             <p className="text-xs text-muted-foreground">out of {crops?.length || 0} total crops</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Irrigation Alerts</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <SkeletonLoader isLoading={isLoadingAlerts} className="h-8 w-12 mb-1">
                <div className="text-2xl font-bold">+{alerts?.length || 0}</div>
            </SkeletonLoader>
            <p className="text-xs text-muted-foreground">{highSeverityAlerts} high-severity</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New AI Advisories</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <SkeletonLoader isLoading={isLoadingAdvisories} className="h-8 w-12 mb-1">
              <div className="text-2xl font-bold">+{advisories?.filter(a => a.source === "AI").length || 0}</div>
            </SkeletonLoader>
            <p className="text-xs text-muted-foreground">generated in the last week</p>
          </CardContent>
        </Card>
        <Card className="border-destructive/50 text-destructive">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pest Alert</CardTitle>
            <Bug className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">High Risk</div>
            <p className="text-xs text-destructive/80">Aphid activity reported nearby</p>
          </CardContent>
        </Card>
      </StaggeredList>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Yield Forecast</CardTitle>
            <CardDescription>An overview of estimated yield for the past 6 months.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                  <Tooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="yield" fill="var(--color-yield)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Crop Status</CardTitle>
            <CardDescription>Health overview of all your crops.</CardDescription>
          </CardHeader>
          <CardContent>
            <StaggeredList className="space-y-4">
              <SkeletonLoader isLoading={isLoadingCrops} className="h-10 w-full" />
              <SkeletonLoader isLoading={isLoadingCrops} className="h-10 w-full" />
              <SkeletonLoader isLoading={isLoadingCrops} className="h-10 w-full" />
              {!isLoadingCrops && crops?.map(crop => (
                <div key={crop.id} className="flex items-center">
                  <Leaf className={`h-5 w-5 mr-3 ${getHealthStatusColor(crop.healthStatus)}`} />
                  <div className="flex-1">
                    <p className="font-medium">{crop.cropName}</p>
                    <p className={`text-sm ${getHealthStatusColor(crop.healthStatus)}`}>{crop.healthStatus}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm">{crop.soilMoisture}%</p>
                    <p className="text-xs text-muted-foreground">Moisture</p>
                  </div>
                </div>
              ))}
              {!isLoadingCrops && !crops?.length && <p className="text-sm text-muted-foreground text-center py-4">No crops found.</p>}
            </StaggeredList>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle className="font-headline">Recent Alerts</CardTitle>
              <CardDescription>
                Critical notifications for your farm.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/dashboard/alerts">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4">
            <StaggeredList>
              <SkeletonLoader isLoading={isLoadingAlerts} className="h-12 w-full" />
              <SkeletonLoader isLoading={isLoadingAlerts} className="h-12 w-full" />
              {!isLoadingAlerts && sortedAlerts.map(alert => (
                <div key={alert.id} className="flex items-start gap-4">
                  <AlertTriangle className={`mt-1 h-5 w-5 shrink-0 ${getAlertSeverityColor(alert.severity)}`} />
                  <div>
                    <p className="font-medium">{alert.cropType}</p>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                  </div>
                </div>
              ))}
              {!isLoadingAlerts && !sortedAlerts.length && <p className="text-sm text-muted-foreground">No recent alerts.</p>}
            </StaggeredList>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle className="font-headline">Recent Advisories</CardTitle>
              <CardDescription>
                Latest insights and recommendations.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/dashboard/advisory">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4">
            <StaggeredList>
              <SkeletonLoader isLoading={isLoadingAdvisories} className="h-12 w-full" />
              <SkeletonLoader isLoading={isLoadingAdvisories} className="h-12 w-full" />
              {!isLoadingAdvisories && sortedAdvisories.map(advisory => (
                <div key={advisory.id} className="flex items-start gap-4">
                  <MessageSquare className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{advisory.title}</p>
                      <Badge variant={advisory.source === 'AI' ? 'default' : 'secondary'} className="text-xs">{advisory.source}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{advisory.message}</p>
                  </div>
                </div>
              ))}
              {!isLoadingAdvisories && !sortedAdvisories.length && <p className="text-sm text-muted-foreground">No new advisories.</p>}
            </StaggeredList>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
