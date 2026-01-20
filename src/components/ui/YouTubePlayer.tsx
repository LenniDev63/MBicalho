import { useState } from 'react';
import { X, Maximize2, Play } from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface YouTubePlayerProps {
  videoUrl: string;
  thumbnail?: boolean;
  className?: string;
}

// Extract YouTube video ID from various URL formats
function getYouTubeId(url: string): string | null {
  if (!url) return null;
  
  // Handle different YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&\s]+)/,
    /(?:youtube\.com\/embed\/)([^?\s]+)/,
    /(?:youtu\.be\/)([^?\s]+)/,
    /(?:youtube\.com\/shorts\/)([^?\s]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  // If it's already just an ID (11 characters)
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
    return url;
  }
  
  return null;
}

export function YouTubePlayer({ videoUrl, thumbnail = true, className = '' }: YouTubePlayerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const videoId = getYouTubeId(videoUrl);
  
  if (!videoId) {
    return (
      <div className={`bg-secondary rounded-xl flex items-center justify-center ${className}`}>
        <Play className="w-8 h-8 text-muted-foreground" />
      </div>
    );
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  if (thumbnail) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className={`relative rounded-xl overflow-hidden group ${className}`}
        >
          <img 
            src={thumbnailUrl} 
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-center justify-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 text-primary-foreground ml-1" fill="currentColor" />
            </div>
          </div>
        </button>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-4xl w-[95vw] p-0 rounded-2xl overflow-hidden bg-black">
            <div className="relative pt-[56.25%]">
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <div className={`relative pt-[56.25%] rounded-xl overflow-hidden ${className}`}>
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
        title="YouTube video player"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}

interface YouTubeThumbnailButtonProps {
  videoUrl: string;
  onPlay: () => void;
  className?: string;
}

export function YouTubeThumbnailButton({ videoUrl, onPlay, className = '' }: YouTubeThumbnailButtonProps) {
  const videoId = getYouTubeId(videoUrl);
  
  if (!videoId) {
    return (
      <button
        onClick={onPlay}
        className={`bg-secondary rounded-xl flex items-center justify-center ${className}`}
      >
        <Play className="w-5 h-5 text-foreground" />
      </button>
    );
  }

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <button
      onClick={onPlay}
      className={`relative rounded-xl overflow-hidden group ${className}`}
    >
      <img 
        src={thumbnailUrl} 
        alt="Video thumbnail"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Play className="w-4 h-4 text-primary-foreground ml-0.5" fill="currentColor" />
        </div>
      </div>
    </button>
  );
}
