
'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { UserProfile } from '@/lib/types';

import { FarmerDashboard } from '@/components/dashboards/farmer-dashboard';
import { AdvisorDashboard } from '@/components/dashboards/advisor-dashboard';
import { AdminDashboard } from '@/components/dashboards/admin-dashboard';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    // If auth is done loading and there's no user, redirect to login.
    if (!isUserLoading && !user) {
      router.push('/');
      return;
    }
    // If the user exists but the profile is still loading, do nothing.
    if (user && isProfileLoading) {
      return;
    }
    // If the user exists, profile has loaded, but there is no profile document, redirect to setup.
    if (user && !isProfileLoading && !userProfile) {
      router.push('/setup');
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, router]);

  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex flex-col gap-8">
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

  if (!userProfile) {
    // This state is shown while redirecting or if there's an issue.
    return (
       <div className="flex flex-col gap-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Welcome!</h1>
          <p className="text-muted-foreground">Checking your profile...</p>
        </div>
      </div>
    );
  }
  
  switch (userProfile.role) {
    case 'farmer':
      return <FarmerDashboard user={user!} userProfile={userProfile} />;
    case 'advisor':
      return <AdvisorDashboard user={user!} userProfile={userProfile} />;
    case 'admin':
      return <AdminDashboard user={user!} userProfile={userProfile} />;
    default:
      return <div>Unknown role. Please contact support or go to /setup to configure your role.</div>;
  }
}
