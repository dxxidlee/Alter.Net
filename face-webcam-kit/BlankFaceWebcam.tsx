'use client';

import { useEffect, useRef, useState } from 'react';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export default function BlankFaceWebcam() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isActive, setIsActive] = useState(false);
  const cameraRef = useRef<Camera | null>(null);
  const faceMeshRef = useRef<FaceMesh | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const initializeFaceMesh = async () => {
      try {
        setIsLoading(true);
        setError('');

        const faceMesh = new FaceMesh({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
          },
        });

        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        faceMesh.onResults(onResults);
        faceMeshRef.current = faceMesh;

        if (videoRef.current) {
          const camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (videoRef.current && faceMeshRef.current) {
                await faceMeshRef.current.send({ image: videoRef.current });
              }
            },
            width: 1280,
            height: 720,
          });

          await camera.start();
          cameraRef.current = camera;
          setIsLoading(false);
        }
      } catch (err) {
        setError('Failed to initialize webcam. Please check permissions.');
        setIsLoading(false);
        console.error(err);
      }
    };

    initializeFaceMesh();

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (faceMeshRef.current) {
        faceMeshRef.current.close();
      }
    };
  }, [isActive]);

  const getSkinColor = (
    ctx: CanvasRenderingContext2D,
    landmarks: any[],
    width: number,
    height: number
  ): string => {
    // Sample skin color from forehead area
    const foreheadIndices = [10, 338, 297, 332, 284, 251, 389, 356, 454];
    const colors: number[][] = [];

    foreheadIndices.forEach((idx) => {
      if (landmarks[idx]) {
        const x = landmarks[idx].x * width;
        const y = landmarks[idx].y * height;
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const pixel = ctx.getImageData(x, y, 1, 1).data;
          colors.push([pixel[0], pixel[1], pixel[2]]);
        }
      }
    });

    if (colors.length > 0) {
      const avgR = colors.reduce((sum, c) => sum + c[0], 0) / colors.length;
      const avgG = colors.reduce((sum, c) => sum + c[1], 0) / colors.length;
      const avgB = colors.reduce((sum, c) => sum + c[2], 0) / colors.length;
      return `rgb(${Math.round(avgR)}, ${Math.round(avgG)}, ${Math.round(avgB)})`;
    }

    return 'rgb(200, 180, 160)'; // Default skin tone
  };

  const fillRegion = (
    ctx: CanvasRenderingContext2D,
    landmarks: any[],
    indices: number[],
    color: string,
    width: number,
    height: number
  ) => {
    const points: { x: number; y: number }[] = [];

    indices.forEach((idx) => {
      if (landmarks[idx]) {
        points.push({
          x: landmarks[idx].x * width,
          y: landmarks[idx].y * height,
        });
      }
    });

    if (points.length > 2) {
      ctx.save();
      
      // Create path
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.closePath();

      // Fill with color
      ctx.fillStyle = color;
      ctx.filter = 'blur(8px)';
      ctx.fill();
      
      ctx.restore();
    }
  };

  const onResults = (results: any) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const width = canvas.width;
    const height = canvas.height;

    // Draw the video frame
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-width, 0);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const landmarks = results.multiFaceLandmarks[0];

      // Get skin color from the original frame
      const skinColor = getSkinColor(ctx, landmarks, width, height);

      // Define landmark indices for facial features
      
      // Left eyebrow
      const leftEyebrow = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
      
      // Right eyebrow
      const rightEyebrow = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
      
      // Left eye (entire eye area)
      const leftEye = [
        33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246,
      ];
      
      // Right eye (entire eye area)
      const rightEye = [
        362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398,
      ];
      
      // Upper lip
      const upperLip = [
        61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 308, 415, 310, 311, 312, 13, 82,
        81, 80, 191, 78,
      ];
      
      // Lower lip
      const lowerLip = [
        61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14,
        87, 178, 88, 95, 78,
      ];

      // Fill all regions with skin color
      fillRegion(ctx, landmarks, leftEyebrow, skinColor, width, height);
      fillRegion(ctx, landmarks, rightEyebrow, skinColor, width, height);
      fillRegion(ctx, landmarks, leftEye, skinColor, width, height);
      fillRegion(ctx, landmarks, rightEye, skinColor, width, height);
      fillRegion(ctx, landmarks, upperLip, skinColor, width, height);
      fillRegion(ctx, landmarks, lowerLip, skinColor, width, height);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl w-full space-y-4">
        <h1 className="text-3xl font-bold text-white text-center mb-8">
          Blank Face Effect
        </h1>

        {!isActive ? (
          <div className="text-center space-y-4">
            <button
              onClick={() => setIsActive(true)}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Start Webcam
            </button>
            <p className="text-gray-400 text-sm">
              Click to start the blank face effect
            </p>
          </div>
        ) : (
          <>
            {isLoading && (
              <div className="text-center text-white">
                <p className="text-xl">Loading face detection...</p>
                <p className="text-sm text-gray-400 mt-2">This may take a moment</p>
              </div>
            )}

            {error && (
              <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 text-red-200">
                {error}
              </div>
            )}

            <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
              <video
                ref={videoRef}
                className="hidden"
                playsInline
              />
              <canvas
                ref={canvasRef}
                className="w-full h-auto"
              />
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setIsActive(false)}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
              >
                Stop Webcam
              </button>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 text-gray-300 text-sm">
              <h3 className="font-semibold mb-2">Effect Active:</h3>
              <ul className="space-y-1 list-disc list-inside">
                <li>Eyes removed (filled with skin color)</li>
                <li>Eyebrows removed (covered with skin tone)</li>
                <li>Lip color removed (matched to skin)</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
