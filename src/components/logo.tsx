import { Sprout } from 'lucide-react';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 text-primary ${className}`}>
      <Sprout className="h-7 w-7" />
      <span className="font-headline text-xl font-bold">SmartAgro Advisor</span>
    </div>
  );
}
