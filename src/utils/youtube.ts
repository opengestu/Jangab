
/**
 * Extracts the YouTube video ID from a YouTube URL
 * 
 * @param url YouTube URL
 * @returns The video ID or null if not found
 */
export function extractYoutubeVideoId(url: string): string | null {
  if (!url) return null;
  
  // Match patterns like:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  
  const regexPatterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/,
    /^([^&?/]+)$/ // Direct video ID
  ];
  
  for (const pattern of regexPatterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
}

/**
 * Check if a URL is a YouTube URL
 * 
 * @param url URL to check
 * @returns true if it's a YouTube URL
 */
export function isYouTubeUrl(url: string): boolean {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
}

/**
 * Check if a YouTube video ID is valid
 * 
 * @param id YouTube video ID to validate
 * @returns true if the ID appears valid
 */
export function isValidYoutubeId(id: string): boolean {
  if (!id) return false;
  // YouTube IDs are typically 11 characters, but this can vary
  return /^[A-Za-z0-9_-]{10,12}$/.test(id);
}

/**
 * Check if a resource is a video resource
 * 
 * @param resource Resource object
 * @param videoId Optional pre-extracted video ID
 * @returns true if it's a video resource
 */
export function isVideoResource(resource: any, videoId?: string | null): boolean {
  if (!resource) return false;
  
  // Check for video type
  if (resource.type && 
     (resource.type.toLowerCase().includes('video') || 
      resource.type.toLowerCase().includes('vidéo'))) {
    return true;
  }
  
  // Check for videoId property
  if (resource.videoId) return true;
  
  // Check if we were passed a pre-extracted videoId
  if (videoId) return true;
  
  // Check for YouTube URL in embedUrl or url
  if (resource.embedUrl && isYouTubeUrl(resource.embedUrl)) return true;
  if (resource.url && isYouTubeUrl(resource.url)) return true;
  
  return false;
}
