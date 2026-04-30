export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
}

export interface ScoreEntry {
  game: string;
  score: number;
  date: string;
}

export type GameType = 'SNAKE' | 'MEMORY' | 'TARGET';
