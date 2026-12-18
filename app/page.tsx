import { LibraryBrowser } from '@/components/LibraryBrowser';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950">Starter Library</h1>
        <p className="text-sm text-stone-600">
          Filter by age band, genre, or keyword and save stories to your shelf.
        </p>
      </div>
      <LibraryBrowser />
    </div>
  );
}
