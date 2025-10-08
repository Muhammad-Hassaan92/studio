import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { mockAlerts } from "@/lib/data";
import { AlertTriangle } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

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

export default function AlertsPage() {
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
            Showing {mockAlerts.length} recent alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockAlerts.map(alert => {
              const styles = getSeverityStyles(alert.severity);
              return (
                <div key={alert.id} className={`flex items-start gap-4 rounded-lg border bg-card p-4 shadow-sm transition-all hover:bg-secondary/50 ${styles.border}`}>
                  <AlertTriangle className={`mt-1 h-6 w-6 shrink-0 ${styles.icon}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{alert.cropType} on {alert.farmName}</p>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(parseISO(alert.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                  </div>
                  <Badge variant={styles.badge} className="ml-4 self-center">{alert.severity}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
