import { references } from '../../data/references';

// Sıra, SeaWorld.js → WORK_SHOTS ile aynıdır (sahnedeki ekranların sırası)
export const WORKS = ['Elixir Hotel & Spa', 'Yılmaz Vero Villaları', 'Kalkan360', 'Ataçelik Gıda', 'Oğuz Oto Lastik', 'Kalkan Tadilat']
  .map((name) => references.find((r) => r.name === name));
export const WORK_HOSTS = WORKS.map((w) => new URL(w.url).host.replace(/^www\./, ''));
