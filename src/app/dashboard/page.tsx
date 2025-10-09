
'use client';

import { useEffect } from 'react';
import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { UserProfile } from '@/lib/types';
import { FarmerDashboard } from '@/components/dashboards/farmer-dashboard';
import { AdvisorDashboard } from '@/components/dashboards/advisor-dashboard';
import { AdminDashboard } from '@/components/dashboards/admin-dashboard';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
    // Don't do anything while everything is loading.
    if (isUserLoading || isProfileLoading) {
      return;
    }

    // If loading is finished and there's no user, redirect to login.
    if (!user) {
      router.push('/');
      return;
    }

    // If user is loaded but there's no profile, redirect to setup.
    if (!userProfile) {
      router.push('/setup');
    }
  }, [user, userProfile, isUserLoading, isProfileLoading, router]);


  if (isUserLoading || isProfileLoading || !userProfile) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  switch (userProfile.role) {
    case 'farmer':
      return <FarmerDashboard user={user} userProfile={userProfile} />;
    case 'advisor':
      return <AdvisorDashboard user={user} userProfile={userProfile} />;
    case 'admin':
      return <AdminDashboard user={user} userProfile={userProfile} />;
    default:
      return <div>Unknown role. Please contact support.</div>;
  }
}
