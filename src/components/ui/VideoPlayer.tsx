import React from 'react';
import ReactPlayer from 'react-player';

interface VideoPlayerProps {
    url: string;
}

export function VideoPlayer({ url }: VideoPlayerProps) {
    if (!url) return null;

    return (
        <div className="relative pt-[56.25%] bg-black rounded-xl overflow-hidden shadow-lg">
            <ReactPlayer
                url={url}
                width="100%"
                height="100%"
                controls
                className="absolute top-0 left-0"
                config={{
                    youtube: {
                        playerVars: { showinfo: 1 }
                    }
                }}
            />
        </div>
    );
}
