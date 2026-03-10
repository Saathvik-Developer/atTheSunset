
import { Shield } from 'lucide-react';

export function Header() {
  return (
    <header className="h-14 bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 text-white flex items-center px-4 shadow-md shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-md flex items-center justify-center shadow-md">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-heading text-lg font-bold tracking-wide">
            AT THE SUNSET
          </h1>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full" />
        <p className="text-xs text-slate-300 uppercase tracking-wider">
          Ministry of Defence
        </p>
      </div>
    </header>
  );
}
