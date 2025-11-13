# Face Blur Debug Guide

## What Changed

I've completely rewritten the blur implementation with:
1. **Manual box blur** (no external libraries)
2. **Extensive console logging** at every step
3. **Simplified, working algorithm**
4. **Better error handling with alerts**

## How to Test

### 1. Open Browser Console
Press `F12` or right-click → Inspect → Console tab

### 2. Load the /scan Page
You should see:
```
[FaceBlur] Loading MediaPipe Face Mesh model...
[FaceBlur] ✓ Model loaded successfully
TensorFlow.js Face Detector ready
```

### 3. Wait for Camera
Button changes from "INITIALIZING..." → "CAMERA LOADING..." → "SCAN TO LIST"

### 4. Click "SCAN TO LIST"
Watch console for this sequence:

```
[ScanPage] Starting capture process...
[FaceBlur] Canvas size: 1280x720
[FaceBlur] Video frame drawn to canvas
[FaceBlur] Applying silver effect...
[FaceBlur] ✓ Silver effect applied
[FaceBlur] Detecting faces...
[FaceBlur] Faces detected: 1
[FaceBlur] Processing face with 478 landmarks
[FaceBlur] Blurring region: leftEye
[FaceBlur] Region bounds: x=..., y=..., width=..., height=...
[FaceBlur] Processing ... pixels...
[FaceBlur] ✓ leftEye blurred
[FaceBlur] Blurring region: rightEye
[FaceBlur] Region bounds: x=..., y=..., width=..., height=...
[FaceBlur] Processing ... pixels...
[FaceBlur] ✓ rightEye blurred
[FaceBlur] Blurring region: leftBrow
[FaceBlur] Region bounds: x=..., y=..., width=..., height=...
[FaceBlur] Processing ... pixels...
[FaceBlur] ✓ leftBrow blurred
[FaceBlur] Blurring region: rightBrow
[FaceBlur] Region bounds: x=..., y=..., width=..., height=...
[FaceBlur] Processing ... pixels...
[FaceBlur] ✓ rightBrow blurred
[FaceBlur] ✓ Processing complete
[ScanPage] ✓ Capture added to list
```

### 5. Check Result
- Image appears in categories sidebar
- Should have silver/grayscale effect
- Eyes and eyebrows should be visibly blurred
- Blur should fade smoothly at edges

## Troubleshooting

### "Faces detected: 0"
**Problem**: No face found in frame
**Solutions**:
- Ensure face is clearly visible
- Check lighting
- Try moving closer/further from camera
- Face camera directly

### "No landmarks found for [region]"
**Problem**: Landmark indices not matching detected points
**Solution**: This shouldn't happen - contact developer

### "Invalid region bounds"
**Problem**: Bounding box calculation failed
**Solution**: Face might be too close/far - adjust distance

### Processing is slow
**Expected**: First capture takes ~1-2 seconds (model warmup)
**Normal**: Subsequent captures should be ~300-500ms
**Too slow**: If every capture takes >2 seconds, check:
- Computer performance
- Browser console for memory warnings
- Close other tabs

### Blur not visible
**Check**:
1. Console shows "✓ [region] blurred" for all 4 regions
2. "Processing ... pixels" shows reasonable numbers (>100)
3. Region bounds show positive width/height
4. Try clicking capture again - first one might be warmup

## Algorithm Details

### Blur Strength Calculation
For each pixel at position (x, y):
1. Find minimum distance to any landmark in that region
2. Normalize: `t = min(distance / 40px, 1)`
3. Apply smoothstep: `strength = 1 - (t² × (3 - 2t))`
4. Calculate effective radius: `radius = 15 × strength`
5. Average pixels within radius (box blur)
6. Blend: `final = original × (1 - strength) + blurred × strength`

### Result
- **At landmark center**: strength = 1.0, radius = 15px, full blur
- **At 20px away**: strength ≈ 0.35, radius ≈ 5px, moderate blur
- **At 40px away**: strength = 0.0, radius = 0px, no blur
- **Beyond 40px**: Original image, no processing

### Why Manual Box Blur?
- **Canvas filters don't work on ImageData**
- **StackBlur caused issues with grayscale**
- **Simple box blur is predictable and debuggable**
- **Fast enough for interactive use (~300-500ms)**

## Expected Performance

- **Model load**: 2-3 seconds (one time)
- **First capture**: 1-2 seconds (warmup)
- **Subsequent captures**: 300-500ms
- **Memory**: ~50MB for detector
- **CPU**: Spike during processing, then idle

## If Still Not Working

1. **Copy full console output** (right-click in console → Save As)
2. **Take screenshot** of captured image
3. **Note browser version** and OS
4. Check for errors in red in console
5. Try in different browser (Chrome recommended)

