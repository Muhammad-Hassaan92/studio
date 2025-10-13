
'use client';

import { createContext, useContext, useMemo, useState, ReactNode, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { User } from 'firebase/auth';
import { collection, query, where, doc, getDoc } from 'firebase/firestore';
import { Farm, Crop, WithId, UserProfile } from '@/lib/types';

interface AppContextType {
  user: (UserProfile & WithId<UserProfile>) | null;
  isUserLoading: boolean;
  farms: WithId<Farm>[];
  loadingFarms: boolean;
  selectedFarm: (WithId<Farm> & { crops: WithId<Crop>[] }) | null;
  loadingSelectedFarm: boolean;
  setSelectedFarmId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user: authUser, isUserLoading: isAuthUserLoading } = useUser();
  const firestore = useFirestore();

  const [userProfile, setUserProfile] = useState< (UserProfile & WithId<UserProfile>) | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  const [selectedFarmId, setSelectedFarmId] = useState<string | null>(null);

  // Fetch user profile
  useEffect(() => {
    if (authUser && firestore) {
      setIsProfileLoading(true);
      const userDocRef = doc(firestore, 'users', authUser.uid);
      getDoc(userDocRef).then(docSnap => {
        if (docSnap.exists()) {
          setUserProfile({ id: docSnap.id, ...docSnap.data() } as WithId<UserProfile>);
        }
        setIsProfileLoading(false);
      });
    } else {
      setIsProfileLoading(false);
    }
  }, [authUser, firestore]);
  
  const farmsQuery = useMemoFirebase(() => {
    if (isAuthUserLoading || !authUser || !firestore) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', authUser.uid));
  }, [firestore, authUser, isAuthUserLoading]);
  const { data: farmsData, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);
  const farms = farmsData || [];

  const cropsByFarmQuery = useMemoFirebase(() => {
      if (!firestore || !selectedFarmId) return null;
      return query(collection(firestore, `farms/${selectedFarmId}/crops`));
  }, [firestore, selectedFarmId]);
  const { data: cropsData, isLoading: isLoadingCrops } = useCollection<Crop>(cropsByFarmQuery);
  const crops = cropsData || [];
  
  useEffect(() => {
    if (!selectedFarmId && farms.length > 0) {
      setSelectedFarmId(farms[0].id);
    }
  }, [farms, selectedFarmId]);

  const selectedFarm = useMemo(() => {
    if (!selectedFarmId || !farms) return null;
    const farm = farms.find(f => f.id === selectedFarmId);
    return farm ? { ...farm, crops } : null;
  }, [selectedFarmId, farms, crops]);
  
  const value = useMemo(() => ({
    user: userProfile,
    isUserLoading: isAuthUserLoading || isProfileLoading,
    farms,
    loadingFarms: isLoadingFarms,
    selectedFarm,
    loadingSelectedFarm: isLoadingCrops,
    setSelectedFarmId,
  }), [userProfile, isAuthUserLoading, isProfileLoading, farms, isLoadingFarms, selectedFarm, isLoadingCrops, setSelectedFarmId]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
