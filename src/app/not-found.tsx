import Link from 'next/link';
import { DEFAULT_ROUTE } from '@/data/subjects';

export default function NotFound() {
  return (
    <div className="h-screen w-screen bg-[#F1F5F9] text-slate-900 flex items-center justify-center p-6">
      <div className="border border-slate-300 bg-white p-6 max-w-md w-full rounded-none space-y-4 shadow-sm">
        <div className="text-xs font-mono uppercase tracking-widest text-amber-700 font-bold">
          404 • Map State Not Found
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Requested study topic or state does not exist.
        </h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          Check the subject/topic/state slug or return to the default Rajasthan study map.
        </p>
        <Link
          href={DEFAULT_ROUTE}
          className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-none transition-colors"
        >
          Open Geography Atlas
        </Link>
      </div>
    </div>
  );
}
