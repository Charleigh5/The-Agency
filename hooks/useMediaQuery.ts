
import { useState, useEffect } from 'react';

/**
 * A custom hook to determine if a media query matches the current window size.
 * @param query The media query string (e.g., '(max-width: 768px)').
 * @returns A boolean indicating if the query matches.
 */
export const useMediaQuery = (query: string): boolean => {
  // Use `window.matchMedia` to check the query, and initialize state.
  // `?.` is for SSR safety, though not strictly needed in this client-side app.
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false);

  useEffect(() => {
    const media = window.matchMedia(query);
    
    // Update state if the media query match status changes.
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    const listener = () => setMatches(media.matches);
    
    // Use the modern `addEventListener` method.
    media.addEventListener('change', listener);
    
    // Cleanup function to remove the listener when the component unmounts.
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};
