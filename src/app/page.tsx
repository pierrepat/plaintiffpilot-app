import { redirect } from 'next/navigation';

/** The console has no marketing surface — send everyone to their dashboard. */
export default function RootPage() {
  redirect('/dashboard');
}
