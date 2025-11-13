'use client';

import { useEffect, useRef, useState } from 'react';

export default function BlankFaceWebcam() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string>('');
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!isActive) return;

    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          processFrame();
        }
      } catch (err) {
        setError('Failed to access webcam. Please check permissions.');
        console.error(err);
      }
    };

    startWebcam();

    return () => {
      // Cleanup
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isActive]);

  const blurRegion = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    blurAmount: number = 50
  ) => {
    // Get the region
    const imageData = ctx.getImageData(x, y, width, height);
    
    // Create a temporary canvas for the region
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    
    if (!tempCtx) return;
    
    tempCtx.putImageData(imageData, 0, 0);
    
    // Apply heavy blur
    ctx.save();
    ctx.filter = `blur(${blurAmount}px)`;
    ctx.drawImage(tempCanvas, x, y, width, height);
    ctx.restore();
  };

  const processFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Fill entire canvas with white first
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Simple face detection based on proportions
    // This is a rough estimate - eyes are typically in the upper 40% of the frame
    // and centered horizontally
    const faceWidth = canvas.width * 0.5;
    const faceHeight = canvas.height * 0.6;
    const faceX = (canvas.width - faceWidth) / 2;
    const faceY = canvas.height * 0.15;

    // Create an ellipse (oval) mask for the face/head area
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      canvas.width / 2, // center X
      faceY + faceHeight / 2, // center Y
      faceWidth / 2, // radius X
      faceHeight / 2, // radius Y
      0, // rotation
      0, // start angle
      Math.PI * 2 // end angle
    );
    ctx.clip();

    // Draw mirrored video frame only within the clipped area
    ctx.scale(-1, 1);
    ctx.translate(-canvas.width, 0);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Eye regions (approximate positions)
    const eyeWidth = faceWidth * 0.15;
    const eyeHeight = faceHeight * 0.08;
    const eyeY = faceY + faceHeight * 0.25;
    
    // Left eye
    const leftEyeX = faceX + faceWidth * 0.25;
    blurRegion(ctx, leftEyeX, eyeY, eyeWidth, eyeHeight, 60);
    
    // Right eye
    const rightEyeX = faceX + faceWidth * 0.6;
    blurRegion(ctx, rightEyeX, eyeY, eyeWidth, eyeHeight, 60);

    // Eyebrow regions
    const eyebrowWidth = faceWidth * 0.18;
    const eyebrowHeight = faceHeight * 0.06;
    const eyebrowY = faceY + faceHeight * 0.18;
    
    // Left eyebrow
    const leftEyebrowX = faceX + faceWidth * 0.23;
    blurRegion(ctx, leftEyebrowX, eyebrowY, eyebrowWidth, eyebrowHeight, 60);
    
    // Right eyebrow
    const rightEyebrowX = faceX + faceWidth * 0.59;
    blurRegion(ctx, rightEyebrowX, eyebrowY, eyebrowWidth, eyebrowHeight, 60);

    // Lip region
    const lipWidth = faceWidth * 0.25;
    const lipHeight = faceHeight * 0.12;
    const lipX = faceX + faceWidth * 0.375;
    const lipY = faceY + faceHeight * 0.65;
    blurRegion(ctx, lipX, lipY, lipWidth, lipHeight, 60);

    animationFrameRef.current = requestAnimationFrame(processFrame);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl w-full space-y-4">
        <h1 className="text-3xl font-bold text-white text-center mb-8">
          Blurred Face Effect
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
              Click to start the blurred face effect
            </p>
          </div>
        ) : (
          <>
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
                muted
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
                <li>Only face/head visible in oval shape</li>
                <li>Everything else is pure white</li>
                <li>Eyes heavily blurred (nearly invisible)</li>
                <li>Eyebrows heavily blurred</li>
                <li>Lips heavily blurred</li>
              </ul>
              <p className="mt-2 text-xs text-gray-400">
                Note: For best results, center your face in the frame
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
