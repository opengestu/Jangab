export interface Resource {
  // Identifiers
  id?: number | string;

  // Titles (some parts of the code use french keys)
  titre?: string;
  title?: string;

  // Basic metadata
  type?: string;
  difficulty?: string;
  duration?: string | number;
  platform?: string;
  description?: string | null; // Ajout de la description
  subject?: string | null; // Ajout de la matière
  level?: string | null; // Ajout du niveau

  // URLs and file storage
  url?: string | null; // external link
  file_url?: string | null; // uploaded file public URL
  file_name?: string | null;

  // Media-specific
  videoId?: string | null;
  embedUrl?: string | null;
  imageUrl?: string | null;

  // Content and structure
  content?: string | null;
  chapter_title?: string | null;
  category?: string | null; // Ajout de la catégorie
}

export interface ResourcesResponse {
  resources: Resource[];
  source: string;
  query: {
    subject: string;
    topic: string;
    type: string;
  };
  timestamp: string;
  total: number;
}

export default Resource;
