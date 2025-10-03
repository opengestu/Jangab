
export interface ResourceSuggestion {
  id: string;
  title: string;
  type: string;
  url: string;
  videoId?: string;
  embedUrl?: string;
  imageUrl?: string;
  content?: string;
  platform?: string;
  duration?: string;
  difficulty?: string;
}
