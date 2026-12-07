import Link from 'next/link';
import { DEFAULT_ROUTE } from '@/data/subjects';

export default function NotFound() {
  return (
    <div className="h-screen w-screen bg-[#070C14] text-slate-100 flex items-center justify-center p-6">
      <div className="border border-[#27364B] bg-[#0B121E] p-6 max-w-md w-full rounded-none space-y-4">
        <div className="text-xs font-mono uppercase tracking-widest text-amber-400">
          404 • Map State Not Found
        </div>
        <h1 className="text-xl font-bold text-slate-100">
          Requested study topic or state does not exist.
        </h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          Check the subject/topic/state slug or return to the default Rajasthan study map.
        </p>
        <Link
          href={DEFAULT_ROUTE}
          className="inline-block bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-none transition-colors"
        >
          Open Geography → Physical Divisions
        </Link>
      </div>
    </div>
  );
}
