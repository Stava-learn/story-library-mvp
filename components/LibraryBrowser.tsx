'use client';

import { useEffect, useMemo, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import type { Story } from '@/lib/types';
import { StoryCard } from './StoryCard';

const STARTER_STORIES: Story[] = [
  {
    id: 'starter-1',
    title: 'The Clockwork Ferry',
    author: 'N. Sen',
    age_group: '9-11',
    genre: 'Adventure',
    hook_summary: 'A harbor ferry only runs at low tide—and its captain takes passenger requests.',
  },
  {
    id: 'starter-2',
    title: 'Signals From Platform 4',
    author: 'D. Alvarez',
    age_group: '12-15',
    genre: 'Sci-Fi',
    hook_summary: 'Late-night commuters start receiving coordinates that match lost library books.',
  },
  {
    id: 'starter-3',
    title: 'Salt & Lanterns',
    author: 'R. Kulkarni',
    age_group: '9-11',
    genre: 'Mystery',
    hook_summary: 'Three cousins track down who is reordering the neighborhood sea-wall markers.',
  },
];

export function LibraryBrowser() {
  const [stories, setStories] = useState<Story[]>(STARTER_STORIES);
  const [ageFilter, setAgeFilter] = useState<'all' | '9-11' | '12-15'>('all');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    async function loadData() {
      const client = getSupabaseClient();
      if (!client) return;

      const { data: storyRows } = await client
        .from('stories')
        .select('id, title, author, age_group, genre, hook_summary, audio_url, source_url')
        .order('title', { ascending: true });

      if (active && storyRows && storyRows.length > 0) {
        setStories(storyRows as Story[]);
      }

      const {
        data: { user },
      } = await client.auth.getUser();

      if (active && user) {
        const { data: savedRows } = await client
          .from('user_library')
          .select('story_id')
          .eq('user_id', user.id);

        if (savedRows) {
          setSavedIds(savedRows.map((row) => String(row.story_id)));
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const genres = useMemo(() => {
    const unique = new Set(stories.map((s) => s.genre).filter(Boolean));
    return ['all', ...Array.from(unique)];
  }, [stories]);

  const filtered = useMemo(() => {
    return stories.filter((story) => {
      if (ageFilter !== 'all' && story.age_group !== ageFilter) return false;
      if (genreFilter !== 'all' && story.genre !== genreFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${story.title} ${story.author} ${story.hook_summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stories, ageFilter, genreFilter, search]);

  async function handleToggleSave(storyId: string) {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setSavedIds((prev) =>
        prev.includes(storyId) ? prev.filter((id) => id !== storyId) : [...prev, storyId]
      );
      setStatusMessage('Saved locally (connect Supabase env vars to sync across devices).');
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStatusMessage('Sign in on the Auth page to sync your reading shelf.');
      return;
    }

    const alreadySaved = savedIds.includes(storyId);
    if (alreadySaved) {
      await supabase
        .from('user_library')
        .delete()
        .eq('user_id', user.id)
        .eq('story_id', storyId);
      setSavedIds((prev) => prev.filter((id) => id !== storyId));
    } else {
      await supabase.from('user_library').insert({ user_id: user.id, story_id: storyId });
      setSavedIds((prev) => [...prev, storyId]);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, author, or hook..."
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-2">
          {(['all', '9-11', '12-15'] as const).map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setAgeFilter(age)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                ageFilter === age
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {age === 'all' ? 'All Ages' : `Ages ${age}`}
            </button>
          ))}

          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="Filter by genre"
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800"
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre === 'all' ? 'All Genres' : genre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusMessage && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          {statusMessage}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((story) => (
          <StoryCard
            key={story.id}
            story={story}
            isSaved={savedIds.includes(story.id)}
            onToggleSave={handleToggleSave}
          />
        ))}
      </div>
    </section>
  );
}
