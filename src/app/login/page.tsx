
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Loader2, Wheat } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

const createSession = async (idToken: string) => {
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) {
    throw new Error('Failed to create session');
  }
};

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const { isUserLoading } = useUser();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        toast({
            variant: 'destructive',
            title: 'Auth service not available',
            description: 'Please try again in a moment.',
        });
        return;
    }
    setIsSigningIn(true);
    try {
      // Sanitize phone number to construct the dummy email/password
      const sanitizedPhoneNumber = phoneNumber.replace(/\D/g, '');
      const email = `${sanitizedPhoneNumber}@example.com`;
      const password = `password${sanitizedPhoneNumber}`;

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      await createSession(idToken);
      
      toast({ title: 'Signed In', description: 'Welcome back to your farm.' });
      
      // Use window.location.href for a full page reload to ensure session is picked up
      window.location.href = '/dashboard';

    } catch (error: any) {
      console.error('Sign In Error:', error);
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: 'Phone number not recognized or an error occurred.',
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const isLoading = isUserLoading || isSigningIn;

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c1417] via-[#0c1e1a] to-[#0c1417]">
      <div className="absolute inset-0 z-0 opacity-10">
        <Wheat className="absolute -left-16 top-1/4 h-64 w-64 text-primary/10" />
        <Wheat className="absolute -right-24 bottom-1/4 h-96 w-96 text-primary/10" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="w-full max-w-md shadow-2xl bg-card/80 backdrop-blur-sm border-white/10">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <Logo />
            </div>
            <CardTitle className="font-headline text-3xl">Welcome Back</CardTitle>
            <CardDescription>Sign in with your phone number to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  placeholder="+92 300 1234567" 
                  required 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full font-bold !mt-6" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSigningIn ? 'Signing In...' : isUserLoading ? 'Loading...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center text-sm">
            <p className="text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Sign Up
              </Link>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}

    