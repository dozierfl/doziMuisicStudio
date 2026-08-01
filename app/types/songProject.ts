export interface SongVersion {
  id: number;
  label: string;
  response: string;
}

export interface SongProject {
  id: string;
  title: string;
  songIdea: string;
  response: string;
  versions: SongVersion[];
  activeVersionId: number | null;
  createdAt: string;
  updatedAt: string;
}