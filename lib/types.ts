export type AgeBand = '9-11' | '12-15';

export interface Story {
  id: string;
  title: string;
  author: string;
  age_group: AgeBand;
  genre: string;
  hook_summary: string;
  audio_url?: string | null;
  source_url?: string | null;
}
