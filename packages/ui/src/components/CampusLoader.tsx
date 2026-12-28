import { CampusLoaderMark } from './CampusLoaderMark';
import { cn } from '../lib/cn';

export interface CampusLoaderProps {
  overlay?: boolean;
}

export const CampusLoader = ({ overlay = false }: CampusLoaderProps) => (
  <div
    className={cn(
      'campus-loader flex flex-col items-center justify-center bg-bg px-4',
      overlay ? 'fixed inset-0 z-[80]' : 'min-h-screen',
    )}
    role="status"
    aria-live="polite"
    aria-busy="true"
    aria-label="Loading Campuz360"
    data-campus-loader=""
  >
    <CampusLoaderMark />
    <p className="campus-loader-copy mt-5 text-center">
      <span className="campus-loader-copy-motion block text-lg font-extrabold tracking-tight text-ink">
        Campuz360
      </span>
      <span className="campus-loader-copy-motion mt-1 block text-mut">Connecting campus</span>
      <span className="campus-loader-copy-static hidden text-lg font-extrabold tracking-tight text-ink">
        Loading Campuz360
      </span>
    </p>
  </div>
);
