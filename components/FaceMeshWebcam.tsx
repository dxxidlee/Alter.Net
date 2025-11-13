'use client';

import { useEffect, useRef } from 'react';

interface FaceMeshWebcamProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onResults: (results: any) => void;
  onStreamingChange?: (isStreaming: boolean) => void;
}

declare global {
  interface Window {
    FaceMesh?: any;
    Camera?: any;
  }
}

export default function FaceMeshWebcam({ 
  videoRef, 
  canvasRef, 
  onResults,
  onStreamingChange 
}: FaceMeshWebcamProps) {
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef(true);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);

  useEffect(() => {
    isMountedRef.current = true;
    let isActive = true;

    const loadMediaPipe = async () => {
      if (typeof window === 'undefined') return null;

      // Check if already loaded
      if (window.FaceMesh && window.Camera) {
        return { FaceMesh: window.FaceMesh, Camera: window.Camera };
      }

      // Load from CDN
      return new Promise<{ FaceMesh: any; Camera: any } | null>((resolve) => {
        const script1 = document.createElement('script');
        script1.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
        script1.crossOrigin = 'anonymous';
        
        const script2 = document.createElement('script');
        script2.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';
        script2.crossOrigin = 'anonymous';
        
        script2.onload = () => {
          if (window.FaceMesh && window.Camera) {
            resolve({ FaceMesh: window.FaceMesh, Camera: window.Camera });
          } else {
            resolve(null);
          }
        };
        
        script1.onload = () => {
          document.head.appendChild(script2);
        };
        
        document.head.appendChild(script1);
      });
    };

    const startWebcam = async () => {
      try {
        if (!isActive || !isMountedRef.current) return;
        
        onStreamingChange?.(false);

        // Load MediaPipe
        const mediaPipe = await loadMediaPipe();
        if (!mediaPipe || !isActive || !isMountedRef.current) {
          onStreamingChange?.(false);
          return;
        }

        const { FaceMesh, Camera } = mediaPipe;

        // Stop any existing stream first
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => {
            try {
              track.stop();
            } catch (e) {
              // Ignore errors during cleanup
            }
          });
          streamRef.current = null;
        }

        // Clear video srcObject
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }

        // Wait a bit for cleanup
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (!isActive || !isMountedRef.current) return;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
        });

        if (!isActive || !isMountedRef.current) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (!videoRef.current || !isActive || !isMountedRef.current) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        const video = videoRef.current;
        video.srcObject = stream;
        
        // Initialize FaceMesh
        const faceMesh = new FaceMesh({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
          }
        });
        
        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        
        faceMesh.onResults(onResults);
        faceMeshRef.current = faceMesh;

        // Wait for video to be ready
        await new Promise<void>((resolve) => {
          if (!video || !isActive || !isMountedRef.current) {
            resolve();
            return;
          }

          if (video.readyState >= 2) {
            resolve();
            return;
          }

          const onLoadedMetadata = () => {
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            resolve();
          };

          video.addEventListener('loadedmetadata', onLoadedMetadata, { once: true });
          
          // Timeout fallback
          setTimeout(() => {
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            resolve();
          }, 3000);
        });

        if (!isActive || !isMountedRef.current) return;

        // Start Camera with FaceMesh
        const camera = new Camera(video, {
          onFrame: async () => {
            if (video && faceMeshRef.current && isActive && isMountedRef.current) {
              await faceMeshRef.current.send({ image: video });
            }
          },
          width: 1280,
          height: 720
        });

        await camera.start();
        cameraRef.current = camera;
        onStreamingChange?.(true);
      } catch (err: any) {
        if (err.name === 'AbortError' || !isActive || !isMountedRef.current) {
          return;
        }
        console.error('Error starting webcam:', err);
        if (isActive && isMountedRef.current) {
          onStreamingChange?.(false);
        }
      }
    };


    startWebcam();

    return () => {
      isActive = false;
      isMountedRef.current = false;
      
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
      
      if (faceMeshRef.current) {
        try {
          faceMeshRef.current.close();
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (e) {
            // Ignore errors during cleanup
          }
        });
        streamRef.current = null;
      }
      
      if (videoRef.current) {
        try {
          videoRef.current.srcObject = null;
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []); // Empty deps - only run once

  return null;
}
