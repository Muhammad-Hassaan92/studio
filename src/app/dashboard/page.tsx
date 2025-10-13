"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { summarizeWeatherRisk } from "@/ai/flows/summarize-weather-risk";
import { AlertCircle, CloudRain, Sun, Droplets, Wind, Thermometer, ArrowRight, Leaf, ListChecks, CalendarDays, MessageCircle, ShoppingCart, LandPlot, Activity, ChevronDown, PlusCircle, Tractor, ScanSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ReactMarkdown from 'react-markdown';
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { getWeatherForCity } from "@/app/actions/get-weather";

type WeatherData = {
    temp: number;
    feels_like: number;
    description: string;
    wind_speed: number;
    rain_chance: number;
    weatherSummary: string;
};

type RiskData = {
    riskLevel: "Low" | "Medium" | "High";
    advice: string;
}

type Task = {
    id: number;
    text: string;
    completed: boolean;
    date: Date;
};

const cropLabels: { [key: string]: string } = {
    wheat: "Wheat",
    cotton: "Cotton",
    sugarcane: "Sugarcane",
    rice: "Rice",
    maize: "Maize",
};

const FeatureCard = ({ icon, title, description, href }: { icon: React.ReactNode, title: string, description: string, href: string }) => (
    <Link href={href} className="group">
        <Card className="h-full flex flex-col hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-start justify-between">
                <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-full">
                        {icon}
                    </div>
                    <CardTitle className="text-xl">{title}</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="flex-1">
                <p className="text-muted-foreground">{description}</p>
            </CardContent>
             <CardContent className="mt-auto">
                 <div className="flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
                    Go to {title} <ArrowRight className="h-4 w-4" />
                </div>
            </CardContent>
        </Card>
    </Link>
);


function WeatherRiskSummary({ weatherData, cropType }: { weatherData: WeatherData | null, cropType: string }) {
    const [riskData, setRiskData] = useState<RiskData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        if (!weatherData || !cropType || cropType === "your crop") {
            setLoading(false);
            return;
        };
        setLoading(true);

        summarizeWeatherRisk({
            weatherSummary: weatherData.weatherSummary,
            primaryCrop: cropType
        }).then(data => {
            setRiskData(data);
            setLoading(false);
        }).catch(e => {
            console.error("Error summarizing weather risk:", e);
            setLoading(false);
        });
    }, [weatherData, cropType]);

    if (loading) {
        return (
             <Card className="col-span-1 lg:col-span-2">
                <CardHeader>
                    <CardTitle>AI-Powered Risk Summary</CardTitle>
                    <CardDescription>Analyzing the latest data for your {cropType.toLowerCase()} crop...</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </CardContent>
            </Card>
        )
    }

    if (!riskData) {
         return (
            <div className="md:col-span-2 lg:col-span-2">
                <Card className="bg-destructive/10 border-destructive">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-destructive">
                            <AlertCircle /> Weather Summary Error
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>The AI risk summary could not be loaded at this time.</p>
                    </CardContent>
                </Card>
            </div>
         );
    }

    return (
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>AI-Powered Risk Summary & Recommendations</CardTitle>
                <CardDescription>Analysis based on hyperlocal weather for your {cropType} crop.</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
                <div className={cn("relative overflow-hidden transition-all duration-300", !isExpanded && "max-h-40")}>
                    <div className="prose prose-sm dark:prose-invert max-w-none space-y-4">
                        <div>
                            <h3 className="font-semibold text-lg mb-2 text-foreground/90">Risk Analysis: <Badge variant={riskData.riskLevel === 'High' ? 'destructive' : 'secondary'}>{riskData.riskLevel} Risk</Badge></h3>
                            <ReactMarkdown>{riskData.advice}</ReactMarkdown>
                        </div>
                    </div>
                     {!isExpanded && <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-card to-transparent" />}
                </div>

                 <Button
                    variant="link"
                    className="p-0 text-primary mt-2"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    {isExpanded ? 'Read Less' : 'Read More'}
                    <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform", isExpanded && "rotate-180")} />
                </Button>
            </CardContent>
        </Card>
    )
}

export default function DashboardPage() {
    const { user, farms, selectedFarm, loadingFarms, isUserLoading } = useApp();
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loadingWeather, setLoadingWeather] = useState(true);

    useEffect(() => {
        try {
            const storedTasks = localStorage.getItem('tasks');
            if(storedTasks) {
                setTasks(JSON.parse(storedTasks));
            }
        } catch (error) {
            console.error("Failed to load tasks from local storage", error);
        }
    }, []);

    const city = user?.city || selectedFarm?.city || 'Lahore';

    useEffect(() => {
        if (!city) {
            setLoadingWeather(false);
            return;
        };

        const fetchWeather = async () => {
            setLoadingWeather(true);
            try {
                const data = await getWeatherForCity(city);
                if (data) {
                    setWeatherData(data);
                } else {
                     throw new Error('Failed to fetch weather data.');
                }
            } catch (e: any) {
                console.error(e);
            } finally {
                setLoadingWeather(false);
            }
        };
        fetchWeather();
    }, [city]);

    const crop = selectedFarm?.crops?.[0]; // Assuming first crop for simplicity
    const cropLabel = crop ? crop.cropName : "your crop";
    const pendingTasks = tasks.filter(t => !t.completed).length;

    const isLoading = isUserLoading || loadingFarms;

    if (isLoading) {
        return (
          <div className="flex flex-col gap-8 p-4">
            <div className="space-y-2">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
            <div className="grid gap-6 lg:grid-cols-5">
              <Skeleton className="h-80 w-full lg:col-span-3" />
              <Skeleton className="h-80 w-full lg:col-span-2" />
            </div>
          </div>
        );
      }

    if (!farms || farms.length === 0) {
        return (
          <div className="flex flex-col items-center justify-center gap-6 rounded-lg border-2 border-dashed p-12 text-center" style={{ minHeight: 'calc(100vh - 200px)'}}>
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

  return (
    <div className="flex flex-col gap-8">
        <div >
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name || 'Farmer'}</h1>
            <p className="text-muted-foreground">Here is your farm's summary for today in {city}.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Selected Farm</CardTitle>
                    <LandPlot className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    {loadingFarms ? <Skeleton className="h-8 w-3/4" /> : (
                         <>
                            <div className="text-2xl font-bold">{selectedFarm?.name || 'No farm selected'}</div>
                            <p className="text-xs text-muted-foreground">
                                {selectedFarm?.area ? `${selectedFarm.area} acres` : 'Create a farm to get started'}
                            </p>
                        </>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Crop</CardTitle>
                    <Leaf className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                     {loadingFarms ? <Skeleton className="h-8 w-1/2" /> : (
                        <>
                            <div className="text-2xl font-bold">{cropLabel === 'your crop' ? 'No crop' : cropLabel}</div>
                            <p className="text-xs text-muted-foreground">
                                {selectedFarm ? 'Primary crop for selected farm' : 'Select a farm to see crop'}
                            </p>
                        </>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Weather</CardTitle>
                    <Thermometer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                     {loadingWeather ? <Skeleton className="h-8 w-3/4" /> : (
                        <>
                            <div className="text-2xl font-bold">{weatherData?.temp ?? 'N/A'}°C</div>
                            <p className="text-xs text-muted-foreground capitalize">
                                {weatherData?.description || 'Weather data unavailable'}
                            </p>
                        </>
                     )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
                    <ListChecks className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{pendingTasks}</div>
                    <p className="text-xs text-muted-foreground">
                        {pendingTasks === 1 ? 'task needs your attention' : 'tasks need your attention'}
                    </p>
                </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {loadingWeather ? (
                <div className="lg:col-span-3">
                    <Card><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
                </div>
            ) : weatherData ? (
                <>
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Weather Details</CardTitle>
                        <CardDescription>Current conditions in {city}.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Sun className="h-6 w-6 text-yellow-500"/>
                                <span className="font-medium">Feels Like</span>
                            </div>
                            <span className="font-semibold">{weatherData.feels_like}°C</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CloudRain className="h-6 w-6 text-blue-500"/>
                                <span className="font-medium">Chance of Rain</span>
                            </div>
                            <span className="font-semibold">{weatherData.rain_chance}%</span>
                        </div>
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Wind className="h-6 w-6 text-gray-500"/>
                                <span className="font-medium">Wind Speed</span>
                            </div>
                            <span className="font-semibold">{weatherData.wind_speed} m/s</span>
                        </div>
                    </CardContent>
                </Card>
                <WeatherRiskSummary weatherData={weatherData} cropType={cropLabel} />
                </>
            ) : (
                <div className="lg:col-span-3">
                    <Card className="bg-destructive/10 border-destructive">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <AlertCircle /> Weather Error
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>Weather data could not be loaded.</p>
                            <p className="text-sm text-muted-foreground mt-2">Please ensure your city is set correctly in your profile and that your Weather API key is configured in a .env.local file (NEXT_PUBLIC_WEATHER_API_KEY).</p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>

        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-4">Quick Actions</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <FeatureCard
                    icon={<ScanSearch className="h-6 w-6 text-primary" />}
                    title="Crop Diagnostics"
                    description="Identify crop issues by uploading a leaf photo."
                    href="/dashboard/crop-health"
                />
                <FeatureCard
                    icon={<Droplets className="h-6 w-6 text-primary" />}
                    title="Irrigation Alerts"
                    description="View automated alerts for your farm's irrigation needs."
                    href="/dashboard/alerts"
                />
                <FeatureCard
                    icon={<MessageCircle className="h-6 w-6 text-primary" />}
                    title="AI Advisory"
                    description="Get AI-powered recommendations from your farm data."
                    href="/dashboard/advisory"
                />
            </div>
        </div>
    </div>
  );
}
