
'use client';

import { User } from 'firebase/auth';
import { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface AdminDashboardProps {
  user: User;
  userProfile: UserProfile;
}

export function AdminDashboard({ user, userProfile }: AdminDashboardProps) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {userProfile.name}.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">System Overview</CardTitle>
          <CardDescription>
            High-level metrics for the SmartAgro Advisor platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Admin-specific components and system-wide data will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
