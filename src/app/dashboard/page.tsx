
'use client';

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

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user) {
    // This should be handled by middleware, but as a fallback
    router.push('/');
    return null;
  }

  if (!userProfile) {
    // If the user is authenticated but has no profile, they need to set it up.
    router.push('/setup');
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
