
'use client';

import { User } from 'firebase/auth';
import { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface AdvisorDashboardProps {
  user: User;
  userProfile: UserProfile;
}

export function AdvisorDashboard({ user, userProfile }: AdvisorDashboardProps) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Advisor Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {userProfile.name}.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Assigned Farms</CardTitle>
          <CardDescription>
            Overview of farms you are advising.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Advisor-specific components and data will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
