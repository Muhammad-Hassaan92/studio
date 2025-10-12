
'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { doc,setDoc } from 'firebase/firestore';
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
    if (!user || !user.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    if (isUserLoading || isProfileLoading) return;
  
    // Not logged in → go to login
    if (!user) {
      router.push('/');
      return;
    }
  
    // If user exists but profile missing → create a default profile
    if (user && !userProfile) {
      const createUserProfile = async () => {
        const userDocRef = doc(firestore, 'users', user.uid);
        await setDoc(userDocRef, {
          uid: user.uid,
          name: user.displayName || 'New User',
          email: user.email,
          role: 'farmer', // or 'advisor' / 'admin' depending on your logic
          createdAt: new Date(),
        });
      };
      createUserProfile();
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, firestore, router]);
  
  if (isUserLoading || isProfileLoading || !userProfile) {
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
  
  switch (userProfile.role) {
    case 'farmer':
      return <FarmerDashboard user={user!} userProfile={userProfile} />;
    case 'advisor':
      return <AdvisorDashboard user={user!} userProfile={userProfile} />;
    case 'admin':
      return <AdminDashboard user={user!} userProfile={userProfile} />;
    default:
      // This case should ideally not be reached if setup flow is mandatory.
      // But as a fallback, we can redirect to setup.
      router.push('/setup');
      return <div>Redirecting to profile setup...</div>;
  }
}
