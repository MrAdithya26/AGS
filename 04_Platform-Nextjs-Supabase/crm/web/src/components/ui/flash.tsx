'use client';
// Shows the result of a saved form as a toast. Server actions redirect with ?saved=1 or ?error=…;
// this turns that into a notification and removes it from the address bar.
import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Toaster, toast } from 'sonner';

export function Flash({ savedLabel }: { savedLabel: string }) {
  const sp = useSearchParams(); const router = useRouter(); const path = usePathname();
  useEffect(() => {
    const err = sp.get('error'); const saved = sp.get('saved'); const done = sp.get('done');
    if (!err && !saved && !done) return;
    if (err) toast.error(err, { duration: 8000 }); else toast.success(done || savedLabel);
    const rest = new URLSearchParams(sp); ['error', 'saved', 'done'].forEach(k => rest.delete(k));
    router.replace(path + (rest.size ? `?${rest}` : ''), { scroll: false });
  }, [sp, router, path, savedLabel]);
  return <Toaster position="top-right" richColors closeButton toastOptions={{ style: { fontFamily: 'var(--font-sans)' } }} />;
}
