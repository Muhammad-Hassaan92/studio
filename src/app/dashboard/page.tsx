'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { UserProfile } from '@/lib/types';

import { FarmerDashboard } from '@/components/dashboards/farmer-dashboard';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const hasCreatedProfile = useRef(false); // prevents double creation

  const userProfileRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    if (isUserLoading || isProfileLoading) return;

    // 🔹 Not logged in → redirect to login
    if (!user) {
      router.push('/');
      return;
    }

    // 🔹 Create default profile if missing
    if (user && !userProfile && !hasCreatedProfile.current && firestore) {
      hasCreatedProfile.current = true;

      const createUserProfile = async () => {
        try {
          const userDocRef = doc(firestore, 'users', user.uid);
          await setDoc(userDocRef, {
            uid: user.uid,
            name: user.displayName || 'New User',
            email: user.email,
            role: 'farmer', // default role
            preferredLanguage: 'en',
            createdAt: serverTimestamp(),
          });
          console.log('✅ Created new user profile');
        } catch (error) {
          console.error('❌ Error creating user profile:', error);
        }
      };

      createUserProfile();
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, firestore, router]);

  // 🔹 Loading state
  if (isUserLoading || isProfileLoading || !userProfile) {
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

  // Always render FarmerDashboard
  return <FarmerDashboard user={user!} userProfile={userProfile} />;
}
