'use client';

import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

// Facial landmark indices for each region
const LEFT_EYE_INDICES = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7, 130, 247, 30, 29, 27, 28, 56, 190, 243, 112, 26, 22, 23, 24, 110, 25];
const RIGHT_EYE_INDICES = [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249, 359, 467, 260, 259, 257, 258, 286, 414, 463, 341, 256, 252, 253, 254, 339, 255];
const LEFT_EYEBROW_INDICES = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 71, 156, 143, 116, 117, 118, 119, 120, 35, 31, 228];
const RIGHT_EYEBROW_INDICES = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276, 301, 383, 372, 345, 346, 347, 348, 349, 265, 261, 448];

let detector: faceLandmarksDetection.FaceLandmarksDetector | null = null;

/**
 * Initialize the TensorFlow.js Face Landmarks detector
 */
export async function initFaceDetector(): Promise<boolean> {
  if (detector) {
    console.log('[FaceBlur] Detector already initialized');
    return true;
  }

  try {
    console.log('[FaceBlur] Loading MediaPipe Face Mesh model...');
    const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
    const detectorConfig: faceLandmarksDetection.MediaPipeFaceMeshTfjsModelConfig = {
      runtime: 'tfjs',
      refineLandmarks: true,
      maxFaces: 1,
    };

    detector = await faceLandmarksDetection.createDetector(model, detectorConfig);
    console.log('[FaceBlur] ✓ Model loaded successfully');
    console.log('[FaceBlur] Detector config:', detectorConfig);
    return true;
  } catch (error) {
    console.error('[FaceBlur] ✗ Error loading model:', error);
    return false;
  }
}

/**
 * Calculate distance between two points
 */
function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/**
 * Smooth hermite interpolation (smoothstep)
 */
function smoothstep(t: number): number {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

/**
 * Simple box blur - average pixels in a radius
 */
function boxBlur(
  imageData: ImageData,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): [number, number, number] {
  let r = 0, g = 0, b = 0, count = 0;
  
  const minX = Math.max(0, x - radius);
  const maxX = Math.min(width - 1, x + radius);
  const minY = Math.max(0, y - radius);
  const maxY = Math.min(height - 1, y + radius);
  
  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const idx = (py * width + px) * 4;
      r += imageData.data[idx];
      g += imageData.data[idx + 1];
      b += imageData.data[idx + 2];
      count++;
    }
  }
  
  return [r / count, g / count, b / count];
}

/**
 * Apply blur to a specific region with distance-based falloff
 */
function blurRegion(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  landmarks: Array<{ x: number; y: number }>,
  indices: number[],
  width: number,
  height: number,
  regionName: string
): void {
  console.log(`[FaceBlur] Blurring region: ${regionName}`);
  
  // Get landmark points in canvas coordinates
  const points = indices
    .map(idx => landmarks[idx])
    .filter(p => p)
    .map(p => ({
      x: p.x * width,
      y: p.y * height
    }));
  
  if (points.length === 0) {
    console.warn(`[FaceBlur] No landmarks found for ${regionName}`);
    return;
  }
  
  // Debug: log first point to verify coordinates
  console.log(`[FaceBlur] ${regionName} first point: normalized(${landmarks[indices[0]].x.toFixed(3)}, ${landmarks[indices[0]].y.toFixed(3)}) -> canvas(${points[0].x.toFixed(0)}, ${points[0].y.toFixed(0)})`);
  
  // Calculate bounding box with padding
  const padding = 30;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  points.forEach(p => {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  });
  
  minX = Math.max(0, Math.floor(minX - padding));
  minY = Math.max(0, Math.floor(minY - padding));
  maxX = Math.min(width, Math.ceil(maxX + padding));
  maxY = Math.min(height, Math.ceil(maxY + padding));
  
  const boxWidth = maxX - minX;
  const boxHeight = maxY - minY;
  
  console.log(`[FaceBlur] Region bounds: x=${minX}, y=${minY}, width=${boxWidth}, height=${boxHeight}`);
  
  if (boxWidth <= 0 || boxHeight <= 0) {
    console.warn(`[FaceBlur] Invalid region bounds for ${regionName}`);
    return;
  }
  
  // Get original image data for the region
  const originalImageData = ctx.getImageData(minX, minY, boxWidth, boxHeight);
  const blurredImageData = ctx.createImageData(boxWidth, boxHeight);
  
  // Copy original data
  blurredImageData.data.set(originalImageData.data);
  
  const maxBlurDistance = 40; // Distance in pixels where blur fades to 0
  const blurRadius = 25; // Base blur radius - balanced between soft and harsh
  
  console.log(`[FaceBlur] Processing ${boxWidth * boxHeight} pixels...`);
  
  // Process each pixel in the region
  for (let y = 0; y < boxHeight; y++) {
    for (let x = 0; x < boxWidth; x++) {
      const canvasX = minX + x;
      const canvasY = minY + y;
      
      // Find distance to nearest landmark
      let minDist = Infinity;
      for (const point of points) {
        const dist = distance(canvasX, canvasY, point.x, point.y);
        minDist = Math.min(minDist, dist);
      }
      
      // Calculate blur strength based on distance
      const normalizedDist = Math.min(minDist / maxBlurDistance, 1);
      const blurStrength = 1 - smoothstep(normalizedDist);
      
      // Only blur if strength > 0
      if (blurStrength > 0.01) {
        const effectiveRadius = Math.ceil(blurRadius * blurStrength);
        
        // Apply box blur
        const [blurR, blurG, blurB] = boxBlur(
          originalImageData,
          x,
          y,
          boxWidth,
          boxHeight,
          effectiveRadius
        );
        
        const idx = (y * boxWidth + x) * 4;
        const origR = originalImageData.data[idx];
        const origG = originalImageData.data[idx + 1];
        const origB = originalImageData.data[idx + 2];
        
        // Blend based on blur strength
        let finalR = origR * (1 - blurStrength) + blurR * blurStrength;
        let finalG = origG * (1 - blurStrength) + blurG * blurStrength;
        let finalB = origB * (1 - blurStrength) + blurB * blurStrength;
        
        // Apply minimal darkening to blurred areas (reduced for pale aesthetic)
        // Very subtle to avoid dark blur regions
        const baseGraying = regionName.includes('Brow') ? 0.03 : 0.02;
        const grayingAmount = blurStrength * baseGraying;
        finalR = finalR * (1 - grayingAmount);
        finalG = finalG * (1 - grayingAmount);
        finalB = finalB * (1 - grayingAmount);
        
        blurredImageData.data[idx] = finalR;
        blurredImageData.data[idx + 1] = finalG;
        blurredImageData.data[idx + 2] = finalB;
      }
    }
  }
  
  // Put the blurred region back
  ctx.putImageData(blurredImageData, minX, minY);
  console.log(`[FaceBlur] ✓ ${regionName} blurred`);
}

/**
 * Process video frame and return image with blurred eyes/eyebrows
 * @param videoElement - Video element to capture from
 * @param existingLandmarks - Optional: Pre-detected landmarks from live feed (faster!)
 */
export async function processCapture(
  videoElement: HTMLVideoElement, 
  existingLandmarks?: Array<{ x: number; y: number }>
): Promise<string> {
  if (!detector) {
    throw new Error('Face detector not initialized. Call initFaceDetector() first.');
  }

  if (!videoElement || videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
    throw new Error('Invalid video element');
  }

  const width = videoElement.videoWidth;
  const height = videoElement.videoHeight;
  
  console.log(`[FaceBlur] Canvas size: ${width}x${height}`);

  try {
    // Create canvas and draw video frame
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Could not get canvas context');

    let mirroredKeypoints: Array<{ x: number; y: number }>;

    // If landmarks provided from live feed, use them (MUCH faster!)
    if (existingLandmarks && existingLandmarks.length > 0) {
      console.log(`[FaceBlur] ✓ Using existing landmarks from live feed (${existingLandmarks.length} points)`);
      
      // Landmarks are in normalized [0,1] coordinates from MediaPipe
      // Need to mirror them to match the mirrored canvas we'll create
      // MediaPipe gives x=0 as left, but our mirrored canvas has x=0 as right
      mirroredKeypoints = existingLandmarks.map(kp => ({
        x: 1 - kp.x,  // Mirror the x coordinate
        y: kp.y
      }));
      
      console.log(`[FaceBlur] Sample landmark before mirror: x=${existingLandmarks[0].x.toFixed(3)}, after: x=${mirroredKeypoints[0].x.toFixed(3)}`);
    } else {
      // Fallback: Detect faces (slower, but works if no live landmarks)
      console.log('[FaceBlur] No existing landmarks, detecting faces from video...');
      console.log(`[FaceBlur] Video state: readyState=${videoElement.readyState}, videoWidth=${videoElement.videoWidth}, videoHeight=${videoElement.videoHeight}`);
      
      const faces = await detector.estimateFaces(videoElement, {
        flipHorizontal: true,
      });

      console.log(`[FaceBlur] Faces detected: ${faces.length}`);

      if (faces.length === 0) {
        // Try without flip
        console.log('[FaceBlur] Retrying without flipHorizontal...');
        const faces2 = await detector.estimateFaces(videoElement, {
          flipHorizontal: false,
        });
        console.log(`[FaceBlur] Faces detected (no flip): ${faces2.length}`);
        
        if (faces2.length === 0) {
          throw new Error('No face detected. The live feed should show + signs if your face is visible.');
        }
        
        const keypoints = faces2[0].keypoints as Array<{ x: number; y: number; z?: number }>;
        mirroredKeypoints = keypoints.map(kp => ({
          x: 1 - kp.x,
          y: kp.y
        }));
      } else {
        const keypoints = faces[0].keypoints as Array<{ x: number; y: number; z?: number }>;
        mirroredKeypoints = keypoints.map(kp => ({
          x: 1 - kp.x,
          y: kp.y
        }));
      }
      
      console.log(`[FaceBlur] Processing face with ${mirroredKeypoints.length} landmarks`);
    }

    // Draw video frame (mirrored)
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-width, 0);
    ctx.drawImage(videoElement, 0, 0, width, height);
    ctx.restore();
    
    console.log('[FaceBlur] Video frame drawn to canvas');

    // Apply levels adjustment with preserved darks for contrast
    console.log('[FaceBlur] Applying pale levels adjustment with contrast...');
    const levelsImageData = ctx.getImageData(0, 0, width, height);
    const levelsData = levelsImageData.data;
    const inputBlack = 35; // Preserve darks (don't lift shadows too much)
    const inputWhite = 180; // Clip highlights for pale look
    const gamma = 1 / 1.8; // Strong gamma for midtone lift
    const brightness = 1.15; // Additional brightness
    
    for (let i = 0; i < levelsData.length; i += 4) {
      // Apply levels to each RGB channel
      for (let j = 0; j < 3; j++) {
        let value = levelsData[i + j];
        
        // Apply input black point (values below this stay dark)
        if (value < inputBlack) {
          value = (value / inputBlack) * inputBlack * 0.3; // Keep darks darker
        } else {
          // Normalize to 0-1 range using white point
          let normalized = (value - inputBlack) / (inputWhite - inputBlack);
          normalized = Math.min(1, Math.max(0, normalized));
          
          // Apply gamma correction
          normalized = Math.pow(normalized, gamma);
          
          // Add brightness boost
          normalized = normalized * brightness;
          
          // Map back to 0-255
          value = Math.round(normalized * 255);
        }
        
        levelsData[i + j] = Math.min(255, Math.max(0, value));
      }
    }
    
    ctx.putImageData(levelsImageData, 0, 0);
    console.log('[FaceBlur] ✓ Pale levels applied');

    // Apply blur to each region (using mirroredKeypoints from earlier)
    blurRegion(canvas, ctx, mirroredKeypoints, LEFT_EYE_INDICES, width, height, 'leftEye');
    blurRegion(canvas, ctx, mirroredKeypoints, RIGHT_EYE_INDICES, width, height, 'rightEye');
    blurRegion(canvas, ctx, mirroredKeypoints, LEFT_EYEBROW_INDICES, width, height, 'leftBrow');
    blurRegion(canvas, ctx, mirroredKeypoints, RIGHT_EYEBROW_INDICES, width, height, 'rightBrow');

    console.log('[FaceBlur] ✓ Blur processing complete');

    // Crop and zoom to show only the head in 3:4 ratio, centered on face
    console.log('[FaceBlur] Cropping to head portrait (3:4 ratio)...');
    
    // Calculate face center from all landmarks
    let sumX = 0, sumY = 0;
    mirroredKeypoints.forEach(kp => {
      sumX += kp.x;
      sumY += kp.y;
    });
    const centerX = sumX / mirroredKeypoints.length;
    const centerY = sumY / mirroredKeypoints.length;
    
    // Convert to canvas coordinates
    const faceCenterX = centerX * width;
    const faceCenterY = centerY * height;
    
    console.log(`[FaceBlur] Face center: (${faceCenterX.toFixed(0)}, ${faceCenterY.toFixed(0)})`);
    
    // Create 3:4 crop box centered on face, showing head with hair and neck
    // Scale factor: adjust to show appropriate amount of head
    const headScale = 1.45; // Lower = zoom out more (shows more hair and neck)
    const cropHeight = height / headScale;
    const cropWidth = cropHeight * (3 / 4); // 3:4 ratio
    
    // Center the crop on the face, shifted up to show full head with less body
    const cropX = Math.max(0, faceCenterX - cropWidth / 2);
    const cropY = Math.max(0, faceCenterY - cropHeight / 1.9); // Shift up to show more hair, less neck/body
    
    // Ensure crop stays within canvas bounds
    const finalCropX = Math.min(cropX, width - cropWidth);
    const finalCropY = Math.min(cropY, height - cropHeight);
    
    console.log(`[FaceBlur] Crop box: x=${finalCropX.toFixed(0)}, y=${finalCropY.toFixed(0)}, w=${cropWidth.toFixed(0)}, h=${cropHeight.toFixed(0)}`);
    
    // Create final cropped canvas
    const croppedCanvas = document.createElement('canvas');
    const outputWidth = 600; // Fixed width for consistent output
    const outputHeight = 800; // 3:4 ratio
    croppedCanvas.width = outputWidth;
    croppedCanvas.height = outputHeight;
    const croppedCtx = croppedCanvas.getContext('2d');
    if (!croppedCtx) throw new Error('Could not create cropped canvas context');
    
    // Draw cropped and scaled portion
    croppedCtx.drawImage(
      canvas,
      finalCropX, finalCropY, cropWidth, cropHeight, // Source crop
      0, 0, outputWidth, outputHeight // Destination (scaled to output size)
    );

    console.log('[FaceBlur] ✓ Processing complete');
    return croppedCanvas.toDataURL('image/png');
  } catch (error) {
    console.error('[FaceBlur] Error processing capture:', error);
    throw error;
  }
}

/**
 * Cleanup function
 */
export function disposeFaceDetector(): void {
  if (detector) {
    detector.dispose();
    detector = null;
    console.log('[FaceBlur] Detector disposed');
  }
}
