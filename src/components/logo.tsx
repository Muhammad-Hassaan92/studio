import { Sprout } from 'lucide-react';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Sprout className="h-7 w-7 text-primary" />
      <div className="flex flex-col">
        <span className="font-headline text-xl font-bold leading-tight text-white">SmartAgro</span>
        <span className="font-headline text-xl font-bold leading-tight text-primary">Advisor</span>
      </div>
    </div>
  );
}
