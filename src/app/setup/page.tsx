
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { updateProfile } from 'firebase/auth';
import { UserProfile } from '@/lib/types';

export default function SetupPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [name, setName] = useState(user?.displayName || '');
  const [role, setRole] = useState<'farmer' | 'advisor' | 'admin'>('farmer');
  const [isLoading, setIsLoading] = useState(false);
  
  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && user) {
        setName(user.displayName || '');
    }
    if (!isUserLoading && !isProfileLoading && userProfile) {
        router.push('/dashboard');
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, router]);


  const handleProfileSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to set up a profile.' });
      return;
    }
    setIsLoading(true);

    try {
      if (user.displayName !== name) {
        await updateProfile(user, { displayName: name });
      }

      const userRef = doc(firestore, 'users', user.uid);
      const userData = {
        uid: user.uid,
        name,
        email: user.email,
        role,
        createdAt: serverTimestamp(),
        preferredLanguage: 'en',
      };
      
      await setDoc(userRef, userData, { merge: true });

      toast({ title: 'Profile Created!', description: "Your profile has been set up successfully." });
      router.push('/dashboard');

    } catch (error: any) {
      console.error('Profile Setup Error:', error);
      toast({
        variant: 'destructive',
        title: 'Setup Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isUserLoading || isProfileLoading) {
      return (
          <div className="flex min-h-screen items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
          </div>
      )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Logo />
          </div>
          <CardTitle className="font-headline text-3xl">Complete Your Profile</CardTitle>
          <CardDescription>Just a few more details to get you started.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSetup} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                type="text" 
                placeholder="Ahmad Khan" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
             <div className="space-y-3">
                <Label>What is your role?</Label>
                <RadioGroup 
                    value={role} 
                    onValueChange={(value: 'farmer' | 'advisor' | 'admin') => setRole(value)} 
                    className="flex flex-wrap gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="farmer" id="role-farmer" />
                    <Label htmlFor="role-farmer">Farmer</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="advisor" id="role-advisor" />
                    <Label htmlFor="role-advisor">Advisor</Label>
                  </div>
                   <div className="flex items-center space-x-2">
                    <RadioGroupItem value="admin" id="role-admin" />
                    <Label htmlFor="role-admin">Admin</Label>
                  </div>
                </RadioGroup>
                <p className="text-xs text-muted-foreground">
                  This will determine the dashboard view you see.
                </p>
              </div>

            <Button type="submit" className="w-full font-bold" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save and Go to Dashboard
            </Button>
          </form>
        </CardContent>
        <CardFooter/>
      </Card>
    </div>
  );
}
