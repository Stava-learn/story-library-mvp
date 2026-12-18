'use client';

import type { Story } from '@/lib/types';

interface StoryCardProps {
  story: Story;
  isSaved: boolean;
  onToggleSave: (storyId: string) => void;
}

export function StoryCard({ story, isSaved, onToggleSave }: StoryCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-stone-500">
          <span>Ages {story.age_group}</span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-stone-700">
            {story.genre}
          </span>
        </div>
        <h2 className="text-lg font-semibold text-stone-950">{story.title}</h2>
        <p className="text-sm text-stone-500">by {story.author}</p>
        <p className="text-sm leading-relaxed text-stone-700">{story.hook_summary}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3">
        {story.audio_url ? (
          <a
            href={story.audio_url}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-stone-800 underline underline-offset-2"
          >
            Listen
          </a>
        ) : (
          <span className="text-xs text-stone-400">Text edition</span>
        )}

        <button
          type="button"
          onClick={() => onToggleSave(story.id)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            isSaved
              ? 'bg-stone-900 text-white'
              : 'border border-stone-300 text-stone-800 hover:bg-stone-100'
          }`}
        >
          {isSaved ? 'Saved' : 'Save to Shelf'}
        </button>
      </div>
    </article>
  );
}
