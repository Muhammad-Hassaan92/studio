
'use client';

import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { IrrigationAlert, Farm, WithId } from "@/lib/types";
import { AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useMemo } from 'react';
import { StaggeredList } from '@/components/StaggeredList';

const getSeverityStyles = (severity: 'Low' | 'Medium' | 'High') => {
  switch (severity) {
    case 'High':
      return {
        badge: 'destructive' as const,
        icon: 'text-destructive',
        border: 'border-l-4 border-destructive',
      };
    case 'Medium':
      return {
        badge: 'secondary' as const,
        icon: 'text-yellow-500',
        border: 'border-l-4 border-yellow-500',
      };
    case 'Low':
      return {
        badge: 'outline' as const,
        icon: 'text-blue-500',
        border: 'border-l-4 border-blue-500',
      };
  }
};

const AlertItem = ({ alert, farmName }: { alert: WithId<IrrigationAlert>, farmName: string }) => {
    const styles = getSeverityStyles(alert.severity);
    // The cropType property may not exist on the sample alert. Provide a default.
    const cropType = alert.cropType || 'General';
    return (
        <div className={`flex items-start gap-4 rounded-lg border bg-card p-4 shadow-sm transition-all hover:bg-secondary/50 ${styles.border}`}>
            <AlertTriangle className={`mt-1 h-6 w-6 shrink-0 ${styles.icon}`} />
            <div className="flex-1">
            <div className="flex items-center justify-between">
                <p className="font-semibold">{cropType} on {farmName}</p>
                <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(alert.timestamp.seconds * 1000), { addSuffix: true })}
                </span>
            </div>
            <p className="text-sm text-muted-foreground">{alert.message}</p>
            </div>
            <Badge variant={styles.badge} className="ml-4 self-center">{alert.severity}</Badge>
        </div>
    );
};

export default function AlertsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const farmsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user, isUserLoading]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const farmIds = useMemo(() => farms?.map(f => f.id) || [], [farms]);

  const alertsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user || isLoadingFarms || farmIds.length === 0) return null;
    return query(collection(firestore, 'alerts'), where('farmId', 'in', farmIds));
  }, [firestore, user, farmIds, isUserLoading, isLoadingFarms]);
  const { data: alerts, isLoading: isLoadingAlerts } = useCollection<IrrigationAlert>(alertsQuery);

  const sortedAlerts = useMemo(() => {
    if (!alerts) return [];
    return [...alerts].sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
  }, [alerts]);

  const isLoading = isLoadingFarms || isLoadingAlerts || isUserLoading;

  const getFarmName = (farmId: string) => farms?.find(f => f.id === farmId)?.name || 'Unknown Farm';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Irrigation Alerts</h1>
        <p className="text-muted-foreground">All automated alerts regarding irrigation needs.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Alert History</CardTitle>
          <CardDescription>
            {isLoading ? 'Loading alerts...' : `Showing ${sortedAlerts?.length || 0} recent alerts.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StaggeredList className="space-y-4">
            <SkeletonLoader isLoading={isLoading} className="h-20 w-full" />
            <SkeletonLoader isLoading={isLoading} className="h-20 w-full" />
            <SkeletonLoader isLoading={isLoading} className="h-20 w-full" />
            
            {!isLoading && sortedAlerts && sortedAlerts.length > 0 && sortedAlerts.map(alert => (
              <AlertItem key={alert.id} alert={alert} farmName={getFarmName(alert.farmId)} />
            ))}

            {!isLoading && (!sortedAlerts || sortedAlerts.length === 0) && (
                <div className="text-center text-muted-foreground py-12">
                    <p>No alerts to display.</p>
                </div>
            )}
          </StaggeredList>
        </CardContent>
      </Card>
    </div>
  );
}
