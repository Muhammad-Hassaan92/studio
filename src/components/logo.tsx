import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Sprout className="h-8 w-8 text-primary" />
      <div className="flex flex-col">
        <span className="font-headline text-xl font-bold leading-tight">SmartAgro</span>
        <span className="font-headline text-base font-bold leading-tight text-primary -mt-1">Advisor</span>
      </div>
    </div>
  );
}
