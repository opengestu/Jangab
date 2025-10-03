
export interface Subject {
  id: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  progress: number;
  lastStudied: string;
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: string;
  content?: string;
  platform?: string;
  duration?: string;
  difficulty?: string;
  videoId?: string;  // Add videoId property as optional
  embedUrl?: string; // Also add embedUrl for consistency with ResourceSuggestion
  imageUrl?: string; // Add imageUrl for illustrations
}
