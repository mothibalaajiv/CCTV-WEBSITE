import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Pause, Play, Loader2, Video, VideoOff, RefreshCw, ShieldCheck } from 'lucide-react';

export default function HlsPlayer({ url, title, status, isAdmin, onPause, onResume, isPending }) {
  const videoRef = useRef(null);
  const [hasSignal, setHasSignal] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let hls;
    let timeoutId;
    let pingInterval;
    setHasSignal(true);
    setIsLoading(true);

    // Register active viewer session with backend while player is open
    const macMatch = url?.match(/\/hls\/([a-f0-9]+)\//i);
    const cleanMac = macMatch ? macMatch[1] : null;

    if (cleanMac && status === 'active') {
      const sendPing = () => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        fetch('/api/streams/ping-viewer', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ camera_mac: cleanMac })
        }).catch(err => console.log('Viewer ping error:', err));
      };

      sendPing();
      pingInterval = setInterval(sendPing, 10000);
    }

    if (videoRef.current && status === 'active') {
      // 15-second timeout for on-demand lease handshake
      timeoutId = setTimeout(() => {
        setHasSignal(false);
        setIsLoading(false);
        if (hls) hls.destroy();
      }, 15000);

      if (Hls.isSupported()) {
        hls = new Hls({
          manifestLoadingTimeOut: 15000,
          manifestLoadingMaxRetry: 5,
          manifestLoadingRetryDelay: 1000,
          levelLoadingTimeOut: 15000,
          levelLoadingMaxRetry: 5,
          fragLoadingTimeOut: 20000,
          fragLoadingMaxRetry: 5,
          enableWorker: true,
          lowLatencyMode: false,
        });
        hls.loadSource(url);
        hls.attachMedia(videoRef.current);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          clearTimeout(timeoutId);
          setHasSignal(true);
          setIsLoading(false);
          videoRef.current.play().catch(e => console.log("Auto-play prevented", e));
        });

        hls.on(Hls.Events.FRAG_LOADED, () => {
          clearTimeout(timeoutId);
          setHasSignal(true);
          setIsLoading(false);
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hls.recoverMediaError();
                break;
              default:
                clearTimeout(timeoutId);
                setHasSignal(false);
                setIsLoading(false);
                if (hls) hls.destroy();
                break;
            }
          }
        });
      } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
        // Native Safari HLS
        videoRef.current.src = url;
        videoRef.current.addEventListener('loadedmetadata', () => {
          clearTimeout(timeoutId);
          setHasSignal(true);
          setIsLoading(false);
          videoRef.current.play().catch(e => console.log("Auto-play prevented", e));
        });
        videoRef.current.addEventListener('error', () => {
          clearTimeout(timeoutId);
          setHasSignal(false);
          setIsLoading(false);
        });
      }
    } else {
      setIsLoading(false);
    }

    return () => {
      clearTimeout(timeoutId);
      if (pingInterval) clearInterval(pingInterval);
      if (hls) hls.destroy();
    };
  }, [url, status, retryKey]);

  const handleRetry = () => {
    setRetryKey(prev => prev + 1);
  };

  const isStreamingLive = status === 'active' && hasSignal && !isLoading;

  return (
    <Card className="overflow-hidden border-[#1E3347] bg-[#101D2B] text-white shadow-xl hover:border-[#C6A66B]/30 transition-all">
      {/* Stream Card Header */}
      <CardHeader className="p-3.5 bg-[#0D1824] border-b border-[#1E3347] flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <div className="h-6 w-6 rounded bg-[#162638] border border-[#1E3347] flex items-center justify-center shrink-0">
            <Video className="h-3.5 w-3.5 text-[#C6A66B]" />
          </div>
          <CardTitle className="text-xs sm:text-sm font-semibold tracking-tight text-white truncate">
            {title}
          </CardTitle>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Pause / Resume Controls for Admin */}
          {isAdmin && status === 'active' && (
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-7 w-7 text-[#8FA2B5] hover:text-white hover:bg-[#162638]" 
              onClick={onPause} 
              disabled={isPending}
              title="Pause Stream"
            >
              <Pause className="h-3.5 w-3.5" />
            </Button>
          )}
          {isAdmin && status === 'paused' && (
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-7 w-7 text-[#C6A66B] hover:text-[#D4B982] hover:bg-[#162638]" 
              onClick={onResume} 
              disabled={isPending}
              title="Resume Stream"
            >
              <Play className="h-3.5 w-3.5" />
            </Button>
          )}

          {/* Stream Status Badge */}
          {isStreamingLive ? (
            <Badge variant="gold" className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6A66B] animate-pulse mr-1" />
              Live
            </Badge>
          ) : isLoading && status === 'active' ? (
            <Badge variant="secondary" className="text-[10px] tracking-wider px-2 py-0.5 text-[#8FA2B5]">
              Connecting...
            </Badge>
          ) : (
            <Badge variant="muted" className="text-[10px] tracking-wider px-2 py-0.5">
              Standby
            </Badge>
          )}
        </div>
      </CardHeader>

      {/* Video Viewport */}
      <CardContent className="p-0 relative aspect-video bg-[#081018] flex items-center justify-center overflow-hidden">
        {status === 'active' ? (
          <>
            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${(!hasSignal || isLoading) ? 'hidden' : ''}`}
              controls
              muted
              playsInline
            />

            {/* Subtle Brand & Integrity Watermark Overlay when active */}
            {isStreamingLive && (
              <div className="absolute top-2.5 left-2.5 pointer-events-none z-10 flex items-center gap-1.5 bg-[#0B1520]/75 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-[#D4B982] font-mono border border-[#C6A66B]/20">
                <ShieldCheck className="h-3 w-3 text-[#C6A66B]" />
                <span>AdaCurve Verified Feed</span>
              </div>
            )}

            {/* Connecting State */}
            {isLoading && hasSignal && (
              <div className="absolute inset-0 bg-[#0B1520]/90 backdrop-blur-sm flex flex-col items-center justify-center text-[#8FA2B5] gap-3 z-10 p-4">
                <div className="h-10 w-10 rounded-full bg-[#162638] border border-[#C6A66B]/30 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#C6A66B]" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-semibold text-white">Initializing Stream Lease...</p>
                  <p className="text-[11px] text-[#8FA2B5]">Requesting on-demand RTSP push from local server</p>
                </div>
              </div>
            )}

            {/* Standby / No Stream Active State (Elegant Real Estate Aesthetic) */}
            {!hasSignal && !isLoading && (
              <div className="absolute inset-0 bg-[#0B1520]/95 flex flex-col items-center justify-center text-[#8FA2B5] gap-3 z-10 p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-[#162638] border border-[#1E3347] flex items-center justify-center text-[#C6A66B]">
                  <VideoOff className="w-6 h-6" />
                </div>
                
                <div className="space-y-1 max-w-xs">
                  <span className="text-sm font-semibold text-white block">Camera in Standby</span>
                  <span className="text-xs text-[#8FA2B5] leading-relaxed block">
                    Bandwidth-optimized stream. Handshake will initialize upon viewer activation.
                  </span>
                </div>

                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleRetry}
                  className="mt-1 gap-2 text-xs h-8 border-[#C6A66B]/30 hover:border-[#C6A66B]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#C6A66B]" />
                  Request Feed Activation
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-6 space-y-2">
            <VideoOff className="h-8 w-8 text-[#8FA2B5]/40 mx-auto" />
            <p className="text-xs font-medium text-[#8FA2B5]">Feed Temporarily Suspended</p>
            <p className="text-[11px] text-[#8FA2B5]/60">Administrator has placed this stream on pause.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
