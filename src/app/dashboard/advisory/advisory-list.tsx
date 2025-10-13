
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { Advisory, Farm, WithId } from '@/lib/types';
import { MessageSquare, Volume2, Pause } from "lucide-react";
import { format } from "date-fns";
import { StaggeredList } from '@/components/StaggeredList';

export function AdvisoryList() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);

  const farmsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user) return null;
    return query(collection(firestore, 'farms'), where('ownerId', '==', user.uid));
  }, [firestore, user, isUserLoading]);
  const { data: farms, isLoading: isLoadingFarms } = useCollection<Farm>(farmsQuery);

  const farmIds = useMemo(() => farms?.map(f => f.id) || [], [farms]);

  const advisoriesQuery = useMemoFirebase(() => {
    if (isUserLoading || !user || farmIds.length === 0) return null;
    return query(collection(firestore, 'advisories'), where('farmId', 'in', farmIds));
  }, [firestore, user, farmIds, isUserLoading]);
  const { data: advisories, isLoading: isLoadingAdvisories } = useCollection<Advisory>(advisoriesQuery);

  const sortedAdvisories = useMemo(() => {
    if (!advisories) return [];
    return [...advisories].sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
  }, [advisories]);

  const handlePlay = (id: string, message: string) => {
    if (typeof window.speechSynthesis === 'undefined') {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    if (currentlyPlaying === id) {
      window.speechSynthesis.cancel();
      setCurrentlyPlaying(null);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.onend = () => setCurrentlyPlaying(null);
    utterance.onerror = () => setCurrentlyPlaying(null);
    window.speechSynthesis.speak(utterance);
    setCurrentlyPlaying(id);
  };
  
  useEffect(() => {
    return () => {
      if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const isLoading = isLoadingAdvisories || isLoadingFarms || isUserLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-start gap-4">
            <SkeletonLoader isLoading className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <SkeletonLoader isLoading className="h-6 w-3/4" />
              <SkeletonLoader isLoading className="h-4 w-full" />
              <SkeletonLoader isLoading className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!sortedAdvisories || sortedAdvisories.length === 0) {
    return (
        <div className="py-12 text-center text-muted-foreground">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium">No advisories yet</h3>
            <p className="mt-1 text-sm text-gray-500">Check back later for AI-powered recommendations.</p>
        </div>
    )
  }

  return (
    <StaggeredList className="space-y-6">
      {sortedAdvisories.map((advisory) => (
        <div key={advisory.id} className="flex items-start gap-4">
          <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <MessageSquare className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="font-headline text-lg font-semibold">{advisory.title}</h3>
                <Badge variant={advisory.source === 'AI' ? 'default' : 'secondary'}>
                  {advisory.source} Generated
                </Badge>
              </div>
              <time dateTime={new Date(advisory.timestamp.seconds * 1000).toISOString()} className="text-sm text-muted-foreground">
                {format(new Date(advisory.timestamp.seconds * 1000), 'MMM d, yyyy')}
              </time>
            </div>
            <p className="text-muted-foreground">
              {advisory.message}
            </p>
            <div className="mt-4 flex justify-end">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => handlePlay(advisory.id, `${advisory.title}. ${advisory.message}`)}
              >
                {currentlyPlaying === advisory.id ? (
                  <Pause className="mr-2 h-4 w-4 animate-pulse" />
                ) : (
                  <Volume2 className="mr-2 h-4 w-4" />
                )}
                {currentlyPlaying === advisory.id ? 'Stop' : 'Listen'}
              </Button>
            </div>
          </div>
        </div>
      ))}
    </StaggeredList>
  );
}

    
