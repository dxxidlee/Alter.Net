"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import FaceMeshWebcam from "@/components/FaceMeshWebcam";
import { initFaceDetector, processCapture, disposeFaceDetector } from "@/lib/faceBlur";

export default function ScanPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState("");
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [hoveredIdentity, setHoveredIdentity] = useState<any | null>(null);
  const topSectionRef = useRef<HTMLDivElement>(null);
  const [dividerTop, setDividerTop] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedItems, setCapturedItems] = useState<string[]>([]);
  const latestLandmarksRef = useRef<any | null>(null);
  const [detectorReady, setDetectorReady] = useState(false);
  const [price, setPrice] = useState<string>('');
  const [showNotification, setShowNotification] = useState(false);

  // Update time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initialize TensorFlow.js Face Detector (fallback - we primarily use live MediaPipe landmarks)
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      console.log('[ScanPage] Initializing TensorFlow.js Face Detector (fallback)...');
      const success = await initFaceDetector();
      if (mounted) {
        setDetectorReady(success);
        if (success) {
          console.log('[ScanPage] ✓ TensorFlow.js Face Detector ready (will use live MediaPipe landmarks when available)');
        } else {
          console.error('[ScanPage] ✗ Failed to initialize Face Detector');
        }
      }
    };

    init();

    return () => {
      mounted = false;
      disposeFaceDetector();
    };
  }, []);

  // Measure top section height for horizontal divider
  useEffect(() => {
    const updateDividerPosition = () => {
      if (topSectionRef.current) {
        setDividerTop(topSectionRef.current.offsetHeight);
      }
    };

    updateDividerPosition();
    const resizeObserver = new ResizeObserver(updateDividerPosition);
    if (topSectionRef.current) {
      resizeObserver.observe(topSectionRef.current);
    }
    const timeout = setTimeout(updateDividerPosition, 100);

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  // Helper function to render the live webcam feed with pale levels adjustment
  const renderBaseFrame = (
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    width: number,
    height: number
  ) => {
    // Draw video frame (mirrored)
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-width, 0);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    // Apply levels adjustment with preserved darks for contrast
    // Bright highlights + preserved shadows = high contrast pale look
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const inputBlack = 35; // Preserve darks (don't lift shadows too much)
    const inputWhite = 180; // Clip highlights for pale look
    const gamma = 1 / 1.8; // Strong gamma for midtone lift
    const brightness = 1.15; // Additional brightness
    
    for (let i = 0; i < data.length; i += 4) {
      // Apply levels to each RGB channel
      for (let j = 0; j < 3; j++) {
        let value = data[i + j];
        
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
        
        data[i + j] = Math.min(255, Math.max(0, value));
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  };

  const onResults = (results: any) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const width = canvas.width;
    const height = canvas.height;

    if (width === 0 || height === 0) return;

    renderBaseFrame(ctx, video, width, height);

    const landmarks = results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0
      ? results.multiFaceLandmarks[0]
      : null;
    latestLandmarksRef.current = landmarks;

    // Overlay face landmarks if detected
    if (landmarks) {
      // Draw each landmark as a plus sign with lines
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      
      landmarks.forEach((point: any) => {
        // Mirror the x coordinate since video is mirrored
        const x = (1 - point.x) * width;
        const y = point.y * height;
        const size = 5;
        
        // Draw horizontal line
        ctx.beginPath();
        ctx.moveTo(x - size, y);
        ctx.lineTo(x + size, y);
        ctx.stroke();
        
        // Draw vertical line
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x, y + size);
        ctx.stroke();
      });
    }
  };

  // FaceMeshWebcam component handles the MediaPipe initialization

  const handleScanToList = async () => {
    const video = videoRef.current;
    const landmarks = latestLandmarksRef.current;
    
    if (!video || !detectorReady) {
      console.warn('[ScanPage] Video or detector not ready');
      alert('Please wait for the detector to initialize');
      return;
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.warn('[ScanPage] Video dimensions not ready');
      alert('Please wait for the camera to fully load');
      return;
    }

    console.log('[ScanPage] Starting capture process...');
    console.log(`[ScanPage] Landmarks available: ${landmarks ? 'YES (' + landmarks.length + ' points)' : 'NO'}`);
    
    try {
      // Process the video frame - pass existing landmarks from live feed for speed!
      const dataUrl = await processCapture(video, landmarks || undefined);
      
      setCapturedItems([dataUrl]); // Replace with new capture (not stacking)
      console.log('[ScanPage] ✓ Capture replaced');
    } catch (error: any) {
      console.error('[ScanPage] ✗ Failed to process capture:', error);
      alert(error.message || 'Failed to process capture. Please ensure your face is clearly visible.');
    }
  };

  const handleSubmitIdentity = () => {
    if (!price || parseFloat(price) <= 0) {
      alert('Please enter a valid price');
      return;
    }

    if (capturedItems.length === 0) {
      alert('Please scan your identity first');
      return;
    }

    // Show notification
    setShowNotification(true);
    
    // Hide notification after 5 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
  };

  // Mock categories with counts
  const categories = [
    { name: "Deceased", count: 50 },
    { name: "Runaways", count: 30 },
    { name: "Missing", count: 40 },
    { name: "Unidentified", count: 25 },
    { name: "Unclaimed", count: 0 },
    { name: "Aliases", count: 8 },
    { name: "Witness Protection", count: 12 },
    { name: "Institutionalized", count: 3 },
    { name: "Foreign Nationals", count: 17 },
    { name: "Tourists", count: 52 },
    { name: "Overdose Cases", count: 71 },
    { name: "Estranged Family Members", count: 93 },
    { name: "Recent Immigrants", count: 12 },
    { name: "Abandoned Accounts", count: 8 },
    { name: "Corporate Ghosts", count: 12 },
    { name: "Failed Musicians", count: 82 },
    { name: "Art School Dropouts", count: 173 },
    { name: "Influencers on Hiatus", count: 16 },
    { name: "OnlyFans Burnouts", count: 102 },
    { name: "Trust Fund Rejects", count: 52 },
    { name: "Rehab Regulars", count: 37 },
    { name: "Ex-Youth Pastors", count: 10 },
  ];

  return (
    <div className="bg-white flex flex-col h-full overflow-hidden">
      {/* Top Header Row */}
      <div className="grid grid-cols-12 border border-black flex-shrink-0 relative">
        {/* Title - Left */}
        <div className="col-span-4 border-r border-black p-6 relative flex items-center">
          <div className="relative w-full pr-20">
            {/* Corner brackets - all four corners */}
            <div className="absolute -top-2 -left-2 w-[28.8px] h-[28.8px] border-t border-l border-black"></div>
            <div className="absolute -top-2 -right-2 w-[28.8px] h-[28.8px] border-t border-r border-black"></div>
            <div className="absolute -bottom-2 -left-2 w-[28.8px] h-[28.8px] border-b border-l border-black"></div>
            <div className="absolute -bottom-2 -right-2 w-[28.8px] h-[28.8px] border-b border-r border-black"></div>
            
            <h1 className="text-6xl font-sans font-light leading-none whitespace-nowrap">
              Alter.Net <span className="font-serif font-light">4338</span>
            </h1>
            <p className="text-3xl font-sans font-light -mt-2 whitespace-nowrap">Anonymous Identity Marketplace</p>
          </div>
        </div>

        {/* Status Info - Center */}
        <div className="col-span-2 border-r border-black flex flex-col h-full">
          {/* Top Section: TIME, STATUS, PRIVACY */}
          <div className="p-3" ref={topSectionRef}>
            <div className="text-xs font-mono space-y-0.5">
              <p>(TIME) {currentTime}</p>
              <p>(STATUS) LIVE</p>
              <p>(PRIVACY) GOOD</p>
            </div>
          </div>
          {/* Border - spans full width */}
          <div className="border-b border-black"></div>
          {/* Bottom Section: LOCATION with Globe */}
          <div className="p-3">
            <div className="flex items-start gap-2">
              <p className="text-xs font-mono">(LOCATION)</p>
              <img src="/assets/img/globe.png" alt="Globe" className="h-16 w-auto" />
            </div>
          </div>
        </div>

        {/* Zoom Box - Always visible, image appears on hover */}
        <div className="col-span-3 border-r border-black flex flex-col h-full relative">
          {/* Top section */}
          <div className="px-3 pt-3 pb-3 flex-1 flex items-center justify-center relative" style={{ overflow: 'visible' }}>
            {/* Image only appears when hovering */}
            {hoveredIdentity && (
              <img 
                src={hoveredIdentity.image} 
                alt={hoveredIdentity.name}
                className="max-w-full max-h-full object-contain z-0"
              />
            )}
            
            {/* Crosshair always visible - measurement scale design */}
            <svg 
              className="absolute pointer-events-none" 
              style={{ zIndex: 50, left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }}
              viewBox="0 0 1200 600"
              preserveAspectRatio="none"
            >
              {/* Left bracket - connected top and bottom */}
              <line x1="60" y1="60" x2="60" y2="540" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="60" y1="60" x2="110" y2="60" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="60" y1="540" x2="110" y2="540" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              
              {/* Right bracket - connected top and bottom */}
              <line x1="1140" y1="60" x2="1140" y2="540" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="1140" y1="60" x2="1090" y2="60" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="1140" y1="540" x2="1090" y2="540" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
              
              {/* Elongated + sign in the center - horizontal line with vertical crossing - 1.2x larger */}
              {/* Horizontal part of center + - 200px * 1.2 = 240px, centered at 600 */}
              <line x1="480" y1="300" x2="720" y2="300" stroke="black" strokeWidth="2.5" />
              {/* Vertical part of center + - 60px * 1.2 = 72px, centered at 300 */}
              <line x1="600" y1="264" x2="600" y2="336" stroke="black" strokeWidth="2.5" />
              
              {/* Ticks on left side of center - 6 ticks, centered with equal distance from center + */}
              {[...Array(6)].map((_, i) => {
                const leftPlusEnd = 202; // Right edge of left plus sign (1.2x larger)
                const centerPlusStart = 480; // Left edge of center + horizontal line (1.2x larger)
                const segmentWidth = centerPlusStart - leftPlusEnd; // Adjusted width
                const spacing = segmentWidth / 7; // 7 gaps for 6 ticks (space before, between, and after)
                const xPos = leftPlusEnd + (spacing * (i + 1)); // Position each tick, centered
                
                // All ticks same height - 12px * 1.2 = 14.4px
                const tickHeight = 14.4; // Uniform height for all ticks, 1.2x larger
                const yCenter = 300;
                const yStart = yCenter - (tickHeight / 2); // Centered vertically
                const yEnd = yCenter + (tickHeight / 2);
                
                return (
                  <line 
                    key={`left-tick-${i}`}
                    x1={xPos} 
                    y1={yStart} 
                    x2={xPos} 
                    y2={yEnd} 
                    stroke="black" 
                    strokeWidth="2.5"
                  />
                );
              })}
              
              {/* Ticks on right side of center - 6 ticks, centered with equal distance from center + */}
              {[...Array(6)].map((_, i) => {
                const centerPlusEnd = 720; // Right edge of center + horizontal line (1.2x larger)
                const rightPlusStart = 998; // Left edge of right plus sign (1.2x larger)
                const segmentWidth = rightPlusStart - centerPlusEnd; // Adjusted width
                const spacing = segmentWidth / 7; // 7 gaps for 6 ticks (space before, between, and after)
                const xPos = centerPlusEnd + (spacing * (i + 1)); // Position each tick, centered
                
                // All ticks same height - 12px * 1.2 = 14.4px
                const tickHeight = 14.4; // Uniform height for all ticks, 1.2x larger
                const yCenter = 300;
                const yStart = yCenter - (tickHeight / 2); // Centered vertically
                const yEnd = yCenter + (tickHeight / 2);
                
                return (
                  <line 
                    key={`right-tick-${i}`}
                    x1={xPos} 
                    y1={yStart} 
                    x2={xPos} 
                    y2={yEnd} 
                    stroke="black" 
                    strokeWidth="2.5"
                  />
                );
              })}
              
              {/* Plus sign at left edge - 1.2x larger (20px * 1.2 = 24px, centered at 190) */}
              <line x1="178" y1="300" x2="202" y2="300" stroke="black" strokeWidth="2.5" />
              <line x1="190" y1="288" x2="190" y2="312" stroke="black" strokeWidth="2.5" />
              
              {/* Plus sign at right edge - 1.2x larger (20px * 1.2 = 24px, centered at 1010) */}
              <line x1="998" y1="300" x2="1022" y2="300" stroke="black" strokeWidth="2.5" />
              <line x1="1010" y1="288" x2="1010" y2="312" stroke="black" strokeWidth="2.5" />
            </svg>
          </div>
        </div>
        
        {/* Horizontal divider extending into title section */}
        {dividerTop > 0 && (
          <>
            {/* Horizontal line extending slightly left, stops at Status section border */}
            <div 
              className="absolute border-b border-black pointer-events-none" 
              style={{ 
                left: 'calc(33.333% - 24px)',
                width: 'calc(50% - 33.333% + 24px)', // Stops at Status border (Status ends at 50%)
                top: `${dividerTop}px`, 
                zIndex: 5 
              }}
            ></div>
            
            {/* Target symbol at the border */}
            <div 
              className="absolute pointer-events-none" 
              style={{ 
                left: '33.333%', 
                top: `${dividerTop}px`,
                transform: 'translate(-50%, -50%)',
                width: '12px',
                height: '12px',
                zIndex: 10
              }}
            >
              {/* Outer ring */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: '12px',
                  height: '12px',
                  border: '1px solid black',
                  borderRadius: '50%',
                  zIndex: 2
                }}
              ></div>
              
              {/* Inner solid circle */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'black',
                  borderRadius: '50%',
                  zIndex: 3
                }}
              ></div>
            </div>
          </>
        )}

        {/* Navigation and Cart - Right */}
        <div className="col-span-3 flex flex-col">
          {/* Navigation Bar */}
          <div className="px-3 pt-3 pb-4 border-b border-black flex flex-col relative">
            <p className="text-xs font-mono pb-3 border-b border-black -mx-3 px-3">(NAVIGATION)</p>
            <div className="flex flex-col pt-2 items-start relative" style={{ paddingTop: '16px' }}>
              {/* Catalog */}
              <button
                onClick={() => router.push("/")}
                className="text-[22.5px] font-sans font-light hover:opacity-60 transition-opacity relative mb-1 leading-none text-left flex items-baseline"
              >
                <span className="relative inline-flex items-baseline">
                  Catalog
                  {pathname === "/" && (
                    <span className="ml-2 text-xs font-mono">(CURRENT)</span>
                  )}
                </span>
              </button>
              {/* List Item below Catalog */}
              <button
                onClick={() => router.push("/scan")}
                className="text-[22.5px] font-sans font-light hover:opacity-60 transition-opacity leading-none text-left flex items-baseline"
              >
                <span className="relative inline-flex items-baseline">
                  List Item
                  {pathname === "/scan" && (
                    <span className="ml-2 text-xs font-mono">(CURRENT)</span>
                  )}
                </span>
              </button>
              
              {/* Vertical ticker/scale on the right - inside Catalog/List Item box only */}
              <div className="absolute right-0 top-0 bottom-0 flex items-center justify-center" style={{ marginTop: '15px' }}>
                <svg className="w-[40px]" style={{ height: '100%' }} viewBox="0 0 40 200" preserveAspectRatio="none">
                  {/* Left bracket - connected path */}
                  <path d="M 10 10 L 5 10 L 5 190 L 10 190" stroke="black" strokeWidth="0.5" fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="butt" strokeLinejoin="miter" />
                  
                  {/* Right bracket - single path matching left bracket structure */}
                  <path d="M 25 10 L 35 10 L 35 190 L 25 190" stroke="black" strokeWidth="0.5" fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="butt" strokeLinejoin="miter" />
                  
                  {/* Minor ticks above middle - end before vertical line to avoid overlap */}
                  <line x1="30" y1="30" x2="34.5" y2="30" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  <line x1="30" y1="50" x2="34.5" y2="50" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  <line x1="30" y1="70" x2="34.5" y2="70" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  <line x1="30" y1="90" x2="34.5" y2="90" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  
                  {/* Major tick in middle - end before vertical line */}
                  <line x1="30" y1="110" x2="34.5" y2="110" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  
                  {/* Minor ticks below middle - end before vertical line */}
                  <line x1="30" y1="130" x2="34.5" y2="130" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  <line x1="30" y1="150" x2="34.5" y2="150" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  <line x1="30" y1="170" x2="34.5" y2="170" stroke="black" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            </div>
          </div>
          
          {/* Cart Bar */}
          <div className="p-3">
            <div className="flex items-center gap-2">
              <div className="text-xs font-mono">
                CART ({cartItems.length})
              </div>
              <div className="flex gap-1 flex-1">
                {cartItems.slice(0, 4).map((item, index) => (
                  <div key={index} className="w-8 h-8 border border-black overflow-hidden">
                    <img 
                      src={item.image || "/placeholder.jpg"} 
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Sort Row */}
      <div className="grid grid-cols-12 border-x border-b border-black flex-shrink-0">
        {/* Search Bar */}
        <div className="col-span-9 border-r border-black p-3 flex items-center gap-3">
          <span className="text-xs font-mono">(SEARCH)</span>
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-xs font-mono uppercase"
            placeholder=""
            style={{ textTransform: 'uppercase' }}
          />
          <button className="text-xs font-mono">(GO)</button>
                  </div>

        {/* Sort Dropdown */}
        <div className="col-span-3 p-3 flex items-center gap-3">
          <p className="text-xs font-mono">(SORT)</p>
          <p className="text-xs font-mono">RELEVANCE</p>
        </div>
                  </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {/* Left Sidebar - Categories */}
        <div className="w-[16.666%] border-l border-r border-b border-black flex flex-col">
          <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden">
            <button
              onClick={handleScanToList}
              disabled={!detectorReady || !isStreaming}
              className="py-3 px-3 text-xs font-mono border-b border-black hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left w-full flex-shrink-0"
            >
              {!detectorReady ? '(INITIALIZING...)' : !isStreaming ? '(CAMERA LOADING...)' : '(SCAN TO LIST)'}
            </button>
            <div className="flex flex-col -mx-px">
              <div 
                className="border-t border-b border-black bg-[#e8e8e8] overflow-hidden"
                style={{ aspectRatio: '3/4', width: '100%' }}
              >
                {capturedItems.length > 0 ? (
                  <img
                    src={capturedItems[0]}
                    alt="Captured identity"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="text-xs font-mono text-black/40">(AWAITING SCAN)</p>
                  </div>
              )}
              </div>
            </div>

            {/* Price Form */}
            <div className="p-3">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-mono block mb-1">(PRICE)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full border border-black px-2 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <button
                  onClick={handleSubmitIdentity}
                  className="w-full border border-black px-3 py-2 text-xs font-mono hover:bg-black hover:text-white transition-colors"
                >
                  (SUBMIT)
                </button>
              </div>
            </div>
          </div>
          
          {/* Logo at bottom */}
          <div className="p-3 mt-auto border-t border-black">
            <img src="/assets/img/logo.png" alt="I+DENTITY Logo" className="w-full" />
                </div>
              </div>

        {/* Notification */}
        {showNotification && (
          <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-black text-white px-6 py-3 text-xs font-mono z-50 border border-white shadow-lg">
            (WE WILL SEND A CONFIRMATION EMAIL AND VERIFICATION; FURTHER INFORMATION WILL BE REQUIRED AFTER VERIFICATION)
          </div>
        )}

        {/* Right Side - Webcam Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="border-r border-b border-black relative">
            <div className="relative bg-[#e8e8e8]" style={{ height: '500px', marginLeft: '-1px' }}>
              {/* FaceMeshWebcam component handles MediaPipe initialization */}
              <FaceMeshWebcam
                videoRef={videoRef}
                canvasRef={canvasRef}
                onResults={onResults}
                onStreamingChange={setIsStreaming}
              />
              {/* Hidden video element for face mesh processing */}
              <video
                ref={videoRef}
                className="hidden"
                playsInline
              />
              {/* Canvas for displaying processed video with face mesh effects */}
              <canvas
                ref={canvasRef}
                className="w-full h-full object-cover"
                style={{ width: 'calc(100% + 1px)' }}
              />
              {/* Left border overlay */}
              <div className="absolute left-0 top-0 bottom-0 w-px bg-black z-10 pointer-events-none"></div>
              {/* Right border overlay - matches bottom border thickness */}
              <div className="absolute top-0 bottom-0 w-px bg-black z-10 pointer-events-none" style={{ right: '-0.75px' }}></div>
              {!isStreaming && (
                <div className="absolute inset-0 flex items-center justify-center bg-black text-white z-20">
                  <p className="text-xs font-mono">(INITIALIZING CAMERA...)</p>
                </div>
              )}
              </div>

            {/* Disclaimer - visible below content */}
            <div className="border-t border-black flex-shrink-0">
              <div className="p-4 flex items-center gap-4">
                <p className="text-xs font-mono">(DISCLAIMER)</p>
                <p className="text-[10.5px] font-sans font-light">
                  This project is a conceptual exploration of digital identity commodification.
                </p>
              </div>
            </div>
            </div>
        </div>
      </div>
    </div>
  );
}

