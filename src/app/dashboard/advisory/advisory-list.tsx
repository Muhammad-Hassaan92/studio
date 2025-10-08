'use client';

import { useState, useEffect } from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockAdvisories } from "@/lib/data";
import { MessageSquare, Volume2, Pause } from "lucide-react";
import { format, parseISO } from "date-fns";

export function AdvisoryList() {
  const [now, setNow] = useState(new Date());
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);

  useEffect(() => {
    // Update "now" every minute to keep relative times fresh
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  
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

    // Stop any currently playing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.onend = () => {
      setCurrentlyPlaying(null);
    };
    utterance.onerror = () => {
      setCurrentlyPlaying(null);
    }
    window.speechSynthesis.speak(utterance);
    setCurrentlyPlaying(id);
  };
  
  useEffect(() => {
    // Cleanup speechSynthesis on component unmount
    return () => {
      if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      {mockAdvisories.map((advisory) => (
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
              <time dateTime={advisory.timestamp} className="text-sm text-muted-foreground">
                {format(parseISO(advisory.timestamp), 'MMM d, yyyy')}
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
    </div>
  );
}
