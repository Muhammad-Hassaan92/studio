
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Wheat, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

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

const DEMO_VERIFICATION_CODE = '123456';

export default function SignupPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'info' | 'verify'>('info');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate sending a code
    setTimeout(() => {
      toast({
        title: 'Verification Code Sent',
        description: `For demo purposes, your code is ${DEMO_VERIFICATION_CODE}`,
      });
      setStep('verify');
      setIsLoading(false);
    }, 1000);
  };
  
  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode !== DEMO_VERIFICATION_CODE) {
      toast({
        variant: 'destructive',
        title: 'Invalid Code',
        description: 'The verification code is incorrect. Please try again.',
      });
      return;
    }

    if (!firestore || !auth) {
      toast({ variant: 'destructive', title: 'Error', description: 'Services not ready. Please try again.' });
      return;
    }
    setIsLoading(true);

    try {
      // Sanitize phone number to create a valid email for Firebase Auth.
      // This removes spaces, dashes, and other symbols.
      const sanitizedPhoneNumber = phoneNumber.replace(/\D/g, '');
      const dummyEmail = `${sanitizedPhoneNumber}@example.com`;
      const dummyPassword = `password${sanitizedPhoneNumber}`;

      const userCredential = await createUserWithEmailAndPassword(auth, dummyEmail, dummyPassword);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      const userRef = doc(firestore, 'users', user.uid);
      const userData = {
        uid: user.uid,
        name,
        phoneNumber,
        age: parseInt(age, 10),
        city,
        role: 'farmer',
        createdAt: serverTimestamp(),
        preferredLanguage: 'en',
      };
      
      setDocumentNonBlocking(userRef, userData, { merge: true });
      
      const idToken = await user.getIdToken();
      await createSession(idToken);

      toast({ title: 'Account Verified!', description: "Welcome to SmartAgro Advisor." });
      router.push('/dashboard');

    } catch (error: any) {
      console.error('Signup Error:', error);
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.code === 'auth/email-already-in-use' 
          ? 'This phone number is already associated with an account.'
          : error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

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
          {step === 'info' ? (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4">
                  <Logo />
                </div>
                <CardTitle className="font-headline text-3xl">Create an Account</CardTitle>
                <CardDescription>Join SmartAgro Advisor to manage your farm efficiently.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInfoSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" type="text" placeholder="Ahmad Khan" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input id="age" type="number" placeholder="e.g., 35" required value={age} onChange={(e) => setAge(e.target.value)} />
                    </div>
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" type="text" placeholder="e.g., Lahore" required value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" placeholder="+92 300 1234567" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-bold !mt-6" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Send Verification Code'}
                  </Button>
                </form>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full">
                  <KeyRound className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="font-headline text-3xl">Verify Your Number</CardTitle>
                <CardDescription>Enter the 6-digit code sent to {phoneNumber}.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerificationSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="code">Verification Code</Label>
                    <Input 
                      id="code" 
                      type="text" 
                      placeholder="123456" 
                      required 
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="text-center text-lg tracking-[0.5em]"
                    />
                  </div>
                  <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Verify and Create Account'}
                  </Button>
                </form>
              </CardContent>
            </>
          )}
          <CardFooter className="justify-center text-sm">
            <p className="text-muted-foreground">
              {step === 'info' ? 'Already have an account? ' : 'Didn’t get a code? '}
              <Link href={step === 'info' ? "/" : "#"} onClick={() => step === 'verify' && setStep('info')} className="font-medium text-primary hover:underline">
                {step === 'info' ? 'Sign In' : 'Go Back'}
              </Link>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
