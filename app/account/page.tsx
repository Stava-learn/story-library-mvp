'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabaseClient } from '@/lib/supabaseClient';

interface SavedRow {
  story_id: string;
  stories: { title: string; author: string } | { title: string; author: string }[] | null;
}

export default function AccountPage() {
  const [email, setEmail] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<{ id: string; title: string; author: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadAccount() {
      const client = getSupabaseClient();
      if (!client) return;

      const {
        data: { user },
      } = await client.auth.getUser();

      if (!active) return;

      if (!user) {
        setEmail(null);
        setLoading(false);
        return;
      }

      setEmail(user.email ?? 'Reader');

      const { data } = await client
        .from('user_library')
        .select('story_id, stories(title, author)')
        .eq('user_id', user.id);

      if (active && data) {
        const mapped = (data as SavedRow[]).map((row) => {
          const story = Array.isArray(row.stories) ? row.stories[0] : row.stories;
          return {
            id: String(row.story_id),
            title: story?.title ?? 'Saved Story',
            author: story?.author ?? 'Unknown Author',
          };
        });
        setSavedItems(mapped);
      }

      setLoading(false);
    }

    loadAccount();
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setEmail(null);
    setSavedItems([]);
  }

  if (loading) {
    return <p className="text-sm text-stone-600">Loading account...</p>;
  }

  if (!email) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-stone-950">Reader Account</h1>
        <p className="text-sm text-stone-600">
          You are not signed in yet (or Supabase environment variables have not been added in
          Vercel).
        </p>
        <div className="flex gap-3">
          <Link
            href="/auth"
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Go to Sign In
          </Link>
          <Link href="/" className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium">
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-stone-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-950">Reader Account</h1>
          <p className="text-sm text-stone-600">{email}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg border border-stone-300 px-3.5 py-1.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
        >
          Sign Out
        </button>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Saved Reading Shelf ({savedItems.length})
        </h2>
        {savedItems.length === 0 ? (
          <p className="text-sm text-stone-600">
            No saved stories yet. Browse the{' '}
            <Link href="/" className="underline">
              library
            </Link>{' '}
            to add titles.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {savedItems.map((item) => (
              <li key={item.id} className="py-2.5 text-sm">
                <span className="font-semibold text-stone-900">{item.title}</span>{' '}
                <span className="text-stone-500">by {item.author}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
