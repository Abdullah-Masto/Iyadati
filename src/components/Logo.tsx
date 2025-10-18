import { Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Stethoscope className="h-6 w-6 text-primary" />
      <h1 className="text-xl font-bold text-primary tracking-tight font-headline">
        عيادتي
      </h1>
    </div>
  );
}
