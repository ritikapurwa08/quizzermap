import { redirect } from 'next/navigation';
import { DEFAULT_ROUTE } from '@/data/subjects';

export default function HomePage() {
  redirect(DEFAULT_ROUTE);
}
