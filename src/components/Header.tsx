
import { Shield } from 'lucide-react';

export function Header() {
  return (
    <header className="h-header bg-primary text-primary-foreground flex items-center px-6 shadow-lg">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-accent rounded-sm flex items-center justify-center">
          <Shield className="w-7 h-7 text-accent-foreground" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold tracking-wide">AT THE SUNSET</h1>
          <p className="text-xs text-primary-foreground/80 uppercase tracking-widest">
            Indian Air Force • Posthumous Records System
          </p>
        </div>
      </div>
      <div className="ml-auto text-right">
        <p className="text-xs text-primary-foreground/60 uppercase tracking-wider">
          Ministry of Defence
        </p>
        <p className="text-xs text-primary-foreground/60">
          Government of India
        </p>
      </div>
    </header>
  );
}
