# Blank Face Webcam Effect - Next.js Integration

## Installation Steps

### 1. Install Dependencies

Add these packages to your project:

```bash
npm install @mediapipe/camera_utils @mediapipe/face_mesh
```

Or if you use yarn:

```bash
yarn add @mediapipe/camera_utils @mediapipe/face_mesh
```

### 2. Add the Component

Place `BlankFaceWebcam.tsx` in your `components/` folder:

```
your-project/
  components/
    BlankFaceWebcam.tsx  ← Place here
```

### 3. Create a Page

**Option A: Create a new route**

Create a new page at `app/blank-face/page.tsx`:

```typescript
import BlankFaceWebcam from '@/components/BlankFaceWebcam';

export default function BlankFacePage() {
  return <BlankFaceWebcam />;
}
```

Then visit: `http://localhost:3000/blank-face`

**Option B: Add to existing page**

Import and use the component anywhere:

```typescript
import BlankFaceWebcam from '@/components/BlankFaceWebcam';

export default function MyPage() {
  return (
    <div>
      <h1>My Page</h1>
      <BlankFaceWebcam />
    </div>
  );
}
```

### 4. Run Your Project

```bash
npm run dev
```

Visit the page where you added the component.

## File Structure

```
your-nextjs-project/
├── app/
│   └── blank-face/          ← New folder for the effect
│       └── page.tsx         ← Page component
├── components/
│   └── BlankFaceWebcam.tsx  ← Main component
├── package.json
└── ...
```

## How to Use

1. Click "Start Webcam" button
2. Allow webcam permissions when prompted
3. The effect will automatically apply:
   - Eyes filled with skin color
   - Eyebrows covered with skin tone
   - Lips matched to skin color
4. Click "Stop Webcam" to end the session

## Browser Requirements

- Modern browser with webcam support
- HTTPS connection (or localhost for development)
- Webcam permissions granted

## Troubleshooting

### "Webcam permission denied"
- Check browser permissions
- Ensure you're on HTTPS or localhost

### "Component not rendering"
- Make sure you installed all dependencies
- Check that the component path is correct
- Verify you're using the 'use client' directive (already included)

### Performance issues
- Close other applications using the webcam
- Try reducing video resolution in the Camera options
- Use a modern browser (Chrome/Edge recommended)

## Customization

### Adjust Video Quality

In `BlankFaceWebcam.tsx`, modify the Camera initialization:

```typescript
const camera = new Camera(videoRef.current, {
  onFrame: async () => { ... },
  width: 1280,  // Change this
  height: 720,  // Change this
});
```

### Change Blur Amount

Modify the blur filter in the `fillRegion` function:

```typescript
ctx.filter = 'blur(8px)';  // Change blur intensity
```

### Add More Features

You can extend the component to add:
- Screenshot/download functionality
- Toggle individual features on/off
- Different color overlays
- Recording capability

## Notes

- This runs entirely in the browser (no server processing)
- MediaPipe models are loaded from CDN on first use
- First load may take a few seconds to download models
- Works best with good lighting and facing the camera
