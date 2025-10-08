"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { mockAdvisories, mockAlerts, mockCrops, mockFarms } from "@/lib/data";
import { useUser } from '@/firebase';
import { ArrowUpRight, Droplets, Leaf, MessageSquare, AlertTriangle, BarChart as BarChartIcon } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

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

const getHealthStatusColor = (status: string) => {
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

export default function DashboardPage() {
  const { user } = useUser();
  const farm = mockFarms[0];
  const totalYield = mockCrops.reduce((sum, crop) => sum + crop.yieldEstimate, 0).toFixed(1);
  const attentionCrops = mockCrops.filter(crop => crop.healthStatus !== 'Healthy').length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Welcome, {user?.displayName?.split(' ')[0] || 'Farmer'}!</h1>
        <p className="text-muted-foreground">Here’s a summary of your farm today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estimated Yield</CardTitle>
            <BarChartIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalYield} tons</div>
            <p className="text-xs text-muted-foreground">across {mockCrops.length} crop types</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crops Needing Attention</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attentionCrops}</div>
            <p className="text-xs text-muted-foreground">out of {mockCrops.length} total crops</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Irrigation Alerts</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{mockAlerts.length}</div>
            <p className="text-xs text-muted-foreground">{mockAlerts.filter(a => a.severity === 'High').length} high-severity</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New AI Advisories</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{mockAdvisories.filter(a => a.source === "AI").length}</div>
            <p className="text-xs text-muted-foreground">generated in the last week</p>
          </CardContent>
        </Card>
      </div>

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
            <div className="space-y-4">
              {mockCrops.map(crop => (
                <div key={crop.id} className="flex items-center">
                  <Leaf className={`h-5 w-5 mr-3 ${getHealthStatusColor(crop.healthStatus)}`} />
                  <div className="flex-1">
                    <p className="font-medium">{crop.type}</p>
                    <p className={`text-sm ${getHealthStatusColor(crop.healthStatus)}`}>{crop.healthStatus}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm">{crop.soilMoisture}%</p>
                    <p className="text-xs text-muted-foreground">Moisture</p>
                  </div>
                </div>
              ))}
            </div>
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
            {mockAlerts.slice(0, 3).map(alert => (
              <div key={alert.id} className="flex items-start gap-4">
                <AlertTriangle className={`mt-1 h-5 w-5 shrink-0 ${getAlertSeverityColor(alert.severity)}`} />
                <div>
                  <p className="font-medium">{alert.cropType} on {alert.farmName}</p>
                  <p className="text-sm text-muted-foreground">{alert.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle className="font-headline">Advisory Feed</CardTitle>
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
            {mockAdvisories.slice(0, 3).map(advisory => (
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
