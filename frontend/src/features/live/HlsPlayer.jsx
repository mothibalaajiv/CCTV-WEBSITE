import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import api from '../../lib/api';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Pause, Play, Loader2, VideoOff, RefreshCw } from 'lucide-react';

export default function HlsPlayer({ url, title, cameraCode, status, isAdmin, onPause, onResume, isPending }) {
  const videoRef = useRef(null);
  const [hasSignal, setHasSignal] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let hls;
    let timeoutId;
    let pingInterval;
    let networkRetryTimeout;
    let isDisposed = false;

    // Register active viewer session with backend while player is open
    const macMatch = url?.match(/\/hls\/([a-f0-9]+)\//i);
    const cleanMac = macMatch ? macMatch[1] : null;

    if ((cleanMac || cameraCode) && status === 'active') {
      const sendPing = () => {
        api.post('/streams/ping-viewer', {
          ...(cleanMac ? { camera_mac: cleanMac } : {}),
          ...(cameraCode ? { camera_code: cameraCode } : {}),
        }).catch(err => console.log('Viewer ping error:', err));
      };

      sendPing();
      pingInterval = setInterval(sendPing, 10000);
    }

    if (videoRef.current && status === 'active' && url) {
      timeoutId = setTimeout(() => {
        if (isDisposed) return;
        setHasSignal(false);
        setIsLoading(false);
        if (hls) hls.destroy();
      }, 45000);

      if (Hls.isSupported()) {
        hls = new Hls({
          manifestLoadingTimeOut: 15000,
          manifestLoadingMaxRetry: 12,
          manifestLoadingRetryDelay: 1500,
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
          videoRef.current?.play().catch(e => console.log("Auto-play prevented", e));
        });

        hls.on(Hls.Events.FRAG_LOADED, () => {
          clearTimeout(timeoutId);
          setHasSignal(true);
          setIsLoading(false);
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal && !isDisposed) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                clearTimeout(networkRetryTimeout);
                networkRetryTimeout = setTimeout(() => {
                  if (!isDisposed && hls) {
                    hls.startLoad();
                  }
                }, 1200);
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
        videoRef.current.src = url;
        videoRef.current.addEventListener('loadedmetadata', () => {
          clearTimeout(timeoutId);
          setHasSignal(true);
          setIsLoading(false);
          videoRef.current?.play().catch(e => console.log("Auto-play prevented", e));
        });
        videoRef.current.addEventListener('error', () => {
          clearTimeout(timeoutId);
          setHasSignal(false);
          setIsLoading(false);
        });
      }
    }

    return () => {
      isDisposed = true;
      clearTimeout(timeoutId);
      clearTimeout(networkRetryTimeout);
      if (pingInterval) clearInterval(pingInterval);
      if (hls) hls.destroy();
    };
  }, [url, cameraCode, status, retryKey]);

  const handleRetry = () => {
    setHasSignal(true);
    setIsLoading(true);
    setRetryKey(prev => prev + 1);
  };

  const activeConnecting = status === 'active' && Boolean(url) && isLoading;
  const activeNoSignal = status === 'active' && (!url || (!hasSignal && !isLoading));
  const isStreamingLive = status === 'active' && Boolean(url) && hasSignal && !isLoading;

  return (
    <Card className="flex flex-col gap-3 sm:gap-4 rounded-2xl sm:rounded-3xl p-3 sm:p-4 hover:border-line-strong">
      {/* Gallery Mat 16:9 Media Frame */}
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-subtle border border-line flex items-center justify-center">
        {status === 'active' ? (
          <>
            <video
              ref={videoRef}
              className={`h-full w-full bg-ink object-cover ${(!hasSignal || isLoading) ? 'hidden' : ''}`}
              controls
              muted
              playsInline
            />

            {activeConnecting && hasSignal && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 sm:gap-2 bg-subtle p-3 sm:p-4 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-accent" strokeWidth={1.5} />
                <p className="text-sm font-medium text-ink">Starting live feed</p>
                <p className="hidden sm:block text-xs text-ink-3">Establishing on-demand stream lease</p>
              </div>
            )}

            {activeNoSignal && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-3 bg-subtle p-3 sm:p-6 text-center">
                <VideoOff className="h-5 w-5 text-ink-3" strokeWidth={1.5} />
                <div className="space-y-0.5 sm:space-y-1 max-w-xs">
                  <p className="text-sm font-medium text-ink">Camera in standby</p>
                  <p className="hidden sm:block text-xs text-ink-3">
                    Stream activates automatically on viewer demand.
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={handleRetry} className="h-9">
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Retry stream</span>
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
            <VideoOff className="h-5 w-5 text-ink-3" strokeWidth={1.5} />
            <p className="text-sm font-medium text-ink">Stream paused</p>
            <p className="text-xs text-ink-3">Paused by site administrator</p>
          </div>
        )}
      </div>

      {/* Text & Controls sharing exact left edge */}
      <div className="flex flex-col flex-1 gap-1 min-w-0">
        {cameraCode && (
          <p className="font-mono text-xs text-ink-3 tabular-nums">
            Unit #{cameraCode}
          </p>
        )}
        <div className="text-base font-medium text-ink leading-snug">
          {title}
        </div>
      </div>

      {/* Footer aligned at baseline */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-line">
        <div>
          {isStreamingLive ? (
            <Badge variant="default">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>Live</span>
            </Badge>
          ) : activeConnecting ? (
            <Badge variant="secondary">Connecting</Badge>
          ) : (
            <Badge variant="muted">{status === 'paused' ? 'Paused' : 'Standby'}</Badge>
          )}
        </div>

        {isAdmin && (
          <div>
            {status === 'active' ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={onPause}
                disabled={isPending}
                aria-label="Pause camera stream"
              >
                <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Pause</span>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={onResume}
                disabled={isPending}
                aria-label="Resume camera stream"
              >
                <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Resume</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
