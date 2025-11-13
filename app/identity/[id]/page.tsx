"use client";

import { useParams, useRouter, usePathname } from "next/navigation";
import identitiesData from "@/data/identities.json";
import { useState, useEffect, useRef } from "react";
import IdentityCard from "@/components/IdentityCard";

export default function IdentityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState("");
  const [hoveredIdentity, setHoveredIdentity] = useState<any>(null);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const topSectionRef = useRef<HTMLDivElement>(null);
  const [dividerTop, setDividerTop] = useState(0);

  const identity = identitiesData.find((item) => item.id === params.id);

  // Generate unique 4-digit code for each identity
  const generateUniqueCode = (id: string): string => {
    // Simple hash function to convert ID to a number
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      const char = id.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    // Convert to positive 4-digit number (1000-9999)
    const code = Math.abs(hash) % 9000 + 1000;
    return String(code).padStart(4, '0');
  };

  const identityCode = identity ? generateUniqueCode(identity.id) : '0000';

  // Format price as xxx.00 ($)
  const formatPrice = (price: string): string => {
    const numericValue = parseFloat(price.replace('$', '').replace(',', ''));
    if (isNaN(numericValue)) return price;
    return `${numericValue.toFixed(2)} ($)`;
  };

  // Update time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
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

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Calculate categories with counts from identitiesData
  const categoryCounts = identitiesData.reduce((acc: Record<string, number>, identity: any) => {
    const category = identity.category || 'Uncategorized';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  // Define category order
  const categoryOrder = [
    "Deceased",
    "Missing Persons",
    "Unidentified",
    "Unclaimed Profiles",
    "Runaways",
    "Witness Protection",
    "Institutionalized",
    "Former Inmates",
    "Suspended Citizenship Cases",
    "Foreign Nationals",
    "Recent Immigrants",
    "Tourists",
    "Abandoned Accounts",
    "Duplicate Records",
    "Content Burnouts"
  ];

  // Build categories array in the specified order
  const categories = categoryOrder.map(name => ({
    name,
    count: categoryCounts[name] || 0
  }));

  // Handle category click - navigate to catalog with category filter
  const handleCategoryClick = (categoryName: string) => {
    router.push(`/?category=${encodeURIComponent(categoryName)}`);
  };

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <p className="text-xs opacity-60">(ERROR)</p>
          <h1 className="text-2xl font-bold mt-2">IDENTITY NOT FOUND</h1>
          <button
            onClick={() => router.push("/")}
            className="mt-8 border border-black px-8 py-3 text-xs hover:bg-black hover:text-white transition-colors"
          >
            ← RETURN TO ARCHIVE
          </button>
        </div>
      </div>
    );
  }

  const handlePurchase = () => {
    setIsPurchasing(true);
    setTimeout(() => {
      router.push(`/checkout?id=${identity.id}`);
    }, 2000);
  };

  return (
    <div className="bg-white flex flex-col h-full overflow-hidden">
      {/* Top Header Row - Exact same as main page */}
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
          <span className="text-xs font-mono">(IDENTITY)</span>
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-xs font-mono uppercase"
            placeholder=""
            style={{ textTransform: 'uppercase' }}
          />
          <button className="text-xs font-mono">({identityCode})</button>
        </div>

        {/* Sort Dropdown */}
        <div className="col-span-3 p-3 flex items-center gap-3">
          <p className="text-xs font-mono">({identity ? identity.name.toUpperCase() : ''})</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {/* Left Sidebar - Categories */}
        <div className="w-[16.666%] border-l border-r border-b border-black flex flex-col">
          <div className="flex-1 flex flex-col">
            <div className="p-3">
              <p className="text-xs font-mono">(CATEGORIES)</p>
            </div>
            <div className="border-b border-black -mx-3"></div>
            <div className="p-3 flex-1">
              <div className="space-y-0 text-[11.5px]">
                {categories.map((category, index) => (
                  <div 
                    key={index} 
                    className="hover:opacity-60 cursor-pointer py-0.5"
                    onClick={() => handleCategoryClick(category.name)}
                  >
                    <span className="leading-tight font-sans font-light">{category.name} <span className="font-mono">({category.count})</span></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Logo at bottom */}
          <div className="p-3 mt-auto">
            <img src="/assets/img/logo.png" alt="I+DENTITY Logo" className="w-full" />
          </div>
        </div>

        {/* Right Side - Product Detail Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="border-r border-b border-black">
            {/* Product detail content */}
            <div className="h-[500px] w-full relative overflow-hidden">
              <div className="flex h-full">
              {/* Left Column: Image Section */}
              <div className="flex h-full flex-shrink-0">
                {/* Main Image - Left, full height */}
                <div className="relative bg-[#e8e8e8] h-full overflow-hidden cursor-crosshair group" style={{ aspectRatio: '3/4', width: 'auto' }}>
                  {identity.image ? (
                    <img 
                      src={identity.image} 
                      alt={identity.name}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                  
                  {/* Reticle overlay on hover - only over image */}
                  <div className="absolute inset-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                    {/* Corner L-markings */}
                    <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-black"></div>
                    <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-black"></div>
                    <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-black"></div>
                    <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-black"></div>
                    
                    {/* Top edge: corner → stroke → T → stroke → corner */}
                    <div className="absolute top-0 left-1 w-6 h-px bg-black"></div>
                    <div className="absolute top-0 right-1 w-6 h-px bg-black"></div>
                    {/* Top center T - horizontal line with vertical extending down */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                    
                    {/* Bottom edge: corner → stroke → T → stroke → corner */}
                    <div className="absolute bottom-0 left-1 w-6 h-px bg-black"></div>
                    <div className="absolute bottom-0 right-1 w-6 h-px bg-black"></div>
                    {/* Bottom center T - horizontal line with vertical extending up */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                    
                    {/* Left edge: corner → stroke → T → stroke → corner */}
                    <div className="absolute left-0 top-1 w-px h-6 bg-black"></div>
                    <div className="absolute left-0 bottom-1 w-px h-6 bg-black"></div>
                    {/* Left center T - vertical line with horizontal extending right */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                    
                    {/* Right edge: corner → stroke → T → stroke → corner */}
                    <div className="absolute right-0 top-1 w-px h-6 bg-black"></div>
                    <div className="absolute right-0 bottom-1 w-px h-6 bg-black"></div>
                    {/* Right center T - vertical line with horizontal extending left */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                    
                    {/* Central reticle */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      {/* Dashed rectangle */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[108px] h-[48px] border border-dashed border-black"></div>
                      {/* Crosshairs - four separate strokes with equal gaps around dot */}
                      {/* Dot: w-1 h-1 (4px/0.25rem), radius 0.125rem. Gap: 0.1875rem (3px) */}
                      {/* Top vertical segment - bottom edge at dot_top + gap */}
                      <div className="absolute top-[calc(50%-0.125rem-0.1875rem)] left-1/2 -translate-x-1/2 -translate-y-full w-px h-8 bg-black"></div>
                      {/* Bottom vertical segment - top edge at dot_bottom + gap */}
                      <div className="absolute top-[calc(50%+0.125rem+0.1875rem)] left-1/2 -translate-x-1/2 w-px h-8 bg-black"></div>
                      {/* Left horizontal segment - right edge at dot_left + gap (longer) */}
                      <div className="absolute top-1/2 left-[calc(50%-0.125rem-0.1875rem)] -translate-y-1/2 -translate-x-full w-20 h-px bg-black"></div>
                      {/* Right horizontal segment - left edge at dot_right + gap (longer) */}
                      <div className="absolute top-1/2 left-[calc(50%+0.125rem+0.1875rem)] -translate-y-1/2 w-20 h-px bg-black"></div>
                      {/* Central dot */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-black rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Thumbnails - Right, stacked vertically, each half height */}
                <div className="flex flex-col h-full flex-shrink-0 items-start border-l border-black">
                  <div className="relative bg-[#e8e8e8] h-1/2 overflow-hidden cursor-crosshair group border-b border-black" style={{ aspectRatio: '3/4', width: 'auto' }}>
                    {identity.image ? (
                      <img 
                        src={identity.image} 
                        alt={identity.name}
                        className="w-full h-full object-cover"
                        style={{ 
                          objectPosition: 'top center',
                          transform: 'scale(2.5) translateY(-10%)',
                          transformOrigin: 'top center'
                        }}
                      />
                    ) : null}
                    {/* Reticle overlay on hover - only over image */}
                    <div className="absolute inset-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                      {/* Corner L-markings */}
                      <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-black"></div>
                      <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-black"></div>
                      <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-black"></div>
                      <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-black"></div>
                      
                      {/* Top edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute top-0 left-1 w-6 h-px bg-black"></div>
                      <div className="absolute top-0 right-1 w-6 h-px bg-black"></div>
                      {/* Top center T - horizontal line with vertical extending down */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                      
                      {/* Bottom edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute bottom-0 left-1 w-6 h-px bg-black"></div>
                      <div className="absolute bottom-0 right-1 w-6 h-px bg-black"></div>
                      {/* Bottom center T - horizontal line with vertical extending up */}
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                      
                      {/* Left edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute left-0 top-1 w-px h-6 bg-black"></div>
                      <div className="absolute left-0 bottom-1 w-px h-6 bg-black"></div>
                      {/* Left center T - vertical line with horizontal extending right */}
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                      
                      {/* Right edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute right-0 top-1 w-px h-6 bg-black"></div>
                      <div className="absolute right-0 bottom-1 w-px h-6 bg-black"></div>
                      {/* Right center T - vertical line with horizontal extending left */}
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                      
                      {/* Central reticle */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        {/* Dashed rectangle */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[108px] h-[48px] border border-dashed border-black"></div>
                        {/* Crosshairs - four separate strokes with equal gaps around dot */}
                        {/* Dot: w-1 h-1 (4px/0.25rem), radius 0.125rem. Gap: 0.1875rem (3px) */}
                        {/* Top vertical segment - bottom edge at dot_top + gap */}
                        <div className="absolute top-[calc(50%-0.125rem-0.1875rem)] left-1/2 -translate-x-1/2 -translate-y-full w-px h-8 bg-black"></div>
                        {/* Bottom vertical segment - top edge at dot_bottom + gap */}
                        <div className="absolute top-[calc(50%+0.125rem+0.1875rem)] left-1/2 -translate-x-1/2 w-px h-8 bg-black"></div>
                        {/* Left horizontal segment - right edge at dot_left + gap (longer) */}
                        <div className="absolute top-1/2 left-[calc(50%-0.125rem-0.1875rem)] -translate-y-1/2 -translate-x-full w-20 h-px bg-black"></div>
                        {/* Right horizontal segment - left edge at dot_right + gap (longer) */}
                        <div className="absolute top-1/2 left-[calc(50%+0.125rem+0.1875rem)] -translate-y-1/2 w-20 h-px bg-black"></div>
                        {/* Central dot */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-black rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  <div className="relative bg-[#e8e8e8] h-1/2 overflow-hidden cursor-crosshair group" style={{ aspectRatio: '3/4', width: 'auto' }}>
                    {identity.image ? (
                      <img 
                        src={identity.image} 
                        alt={identity.name}
                        className="w-full h-full object-cover"
                        style={{ 
                          objectPosition: 'bottom center',
                          transform: 'scale(2.0)',
                          transformOrigin: 'bottom center'
                        }}
                      />
                    ) : null}
                    {/* Reticle overlay on hover - only over image */}
                    <div className="absolute inset-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                      {/* Corner L-markings */}
                      <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-black"></div>
                      <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-black"></div>
                      <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-black"></div>
                      <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-black"></div>
                      
                      {/* Top edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute top-0 left-1 w-6 h-px bg-black"></div>
                      <div className="absolute top-0 right-1 w-6 h-px bg-black"></div>
                      {/* Top center T - horizontal line with vertical extending down */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                      
                      {/* Bottom edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute bottom-0 left-1 w-6 h-px bg-black"></div>
                      <div className="absolute bottom-0 right-1 w-6 h-px bg-black"></div>
                      {/* Bottom center T - horizontal line with vertical extending up */}
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px bg-black"></div>
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-1.5 bg-black"></div>
                      
                      {/* Left edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute left-0 top-1 w-px h-6 bg-black"></div>
                      <div className="absolute left-0 bottom-1 w-px h-6 bg-black"></div>
                      {/* Left center T - vertical line with horizontal extending right */}
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                      
                      {/* Right edge: corner → stroke → T → stroke → corner */}
                      <div className="absolute right-0 top-1 w-px h-6 bg-black"></div>
                      <div className="absolute right-0 bottom-1 w-px h-6 bg-black"></div>
                      {/* Right center T - vertical line with horizontal extending left */}
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-px h-4 bg-black"></div>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-px bg-black"></div>
                      
                      {/* Central reticle */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        {/* Dashed rectangle */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[108px] h-[48px] border border-dashed border-black"></div>
                        {/* Crosshairs - four separate strokes with equal gaps around dot */}
                        {/* Dot: w-1 h-1 (4px/0.25rem), radius 0.125rem. Gap: 0.1875rem (3px) */}
                        {/* Top vertical segment - bottom edge at dot_top + gap */}
                        <div className="absolute top-[calc(50%-0.125rem-0.1875rem)] left-1/2 -translate-x-1/2 -translate-y-full w-px h-8 bg-black"></div>
                        {/* Bottom vertical segment - top edge at dot_bottom + gap */}
                        <div className="absolute top-[calc(50%+0.125rem+0.1875rem)] left-1/2 -translate-x-1/2 w-px h-8 bg-black"></div>
                        {/* Left horizontal segment - right edge at dot_left + gap (longer) */}
                        <div className="absolute top-1/2 left-[calc(50%-0.125rem-0.1875rem)] -translate-y-1/2 -translate-x-full w-20 h-px bg-black"></div>
                        {/* Right horizontal segment - left edge at dot_right + gap (longer) */}
                        <div className="absolute top-1/2 left-[calc(50%+0.125rem+0.1875rem)] -translate-y-1/2 w-20 h-px bg-black"></div>
                        {/* Central dot */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-black rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Info Section */}
              <div className="flex flex-col overflow-hidden min-h-0 flex-1 border-l border-black">
                {/* Title Bar */}
                <div className="px-3 pt-3 pb-4 border-b border-black flex-shrink-0">
                  <div className="text-xs text-black pb-3 border-b border-black -mx-3 px-3 font-mono">(TITLE)</div>
                  <div className="flex flex-col pt-2" style={{ paddingTop: '16px' }}>
                    <div className="text-xl font-light mb-0.5 font-sans flex items-baseline gap-2" style={{ lineHeight: '0.5' }}>
                      <span>{identity.name}</span>
                      <span className="text-xl font-serif">{identityCode}</span>
                    </div>
                    <div className="text-sm font-light text-black font-sans" style={{ lineHeight: '0.6' }}>{identity.type}</div>
                  </div>
                </div>

                {/* Details Section */}
                <div className="border-b border-black flex-shrink-0">
                  {/* Two columns container */}
                  <div className="grid grid-cols-2 relative border-b border-black">
                    {/* Vertical divider that touches bottom border */}
                    <div className="absolute top-0 left-1/2 bottom-0 w-px bg-black -translate-x-1/2"></div>
                    {/* Left Column */}
                    <div className="px-3 pt-3 pb-3">
                      <div className="mb-1 text-xs font-mono">(ORIGIN) {identity.origin.toUpperCase()}</div>
                      <div className="mb-1 text-xs font-mono">(ACTIVE PERIOD) {identity.yearsActive.toUpperCase().replace('–', '-')}</div>
                      <div className="mb-1 text-xs font-mono">(STATUS) {identity.status.toUpperCase()}</div>
                      <div className="mb-1 text-xs font-mono">
                        (NATIONALITY) {
                          identity.origin.includes("FR") ? "FRENCH" :
                          identity.origin.includes("KR") ? "KOREAN" :
                          identity.origin.includes("SG") ? "SINGAPOREAN" :
                          identity.origin.includes("US") ? "AMERICAN" :
                          identity.origin.includes("UK") ? "BRITISH" : "N/A"
                        }
                      </div>
                    </div>
                    {/* Right Column */}
                    <div className="px-3 pt-3 pb-3">
                      <div className="mb-1 text-xs font-mono">(DATE OF BIRTH) 07-19-2005</div>
                      <div className="mb-1 text-xs font-mono">(GENDER) FEMALE</div>
                      <div className="mb-1 text-xs font-mono">(HEIGHT) 5'-9"</div>
                      <div className="mb-1 text-xs font-mono">(EYES) BROWN</div>
                    </div>
                  </div>
                  {/* Note - spans full width */}
                  <div className="px-3 py-2 text-xs text-black">
                    <div className="break-words font-sans font-light">
                      Additional details will be included in the full transfer package.
                    </div>
                  </div>
                </div>

                {/* Description Section */}
                <div className="px-3 pt-3 pb-4 border-b border-black flex-shrink-0">
                  <div className="text-xs text-black pb-3 border-b border-black -mx-3 px-3 font-mono">(DESCRIPTION)</div>
                  <div className="flex flex-col pt-2" style={{ paddingTop: '16px' }}>
                    <div className="text-xs leading-tight text-black font-sans font-light">
                      {identity.description}
                    </div>
                  </div>
                </div>

                {/* Acquisition Cost Section */}
                <div className="px-3 pt-3 flex-shrink-0">
                  <div className="flex justify-between items-baseline text-xs text-black pb-3 border-b border-black -mx-3 px-3">
                    <span className="font-mono">(ACQUISITION COST)</span>
                    <span className="font-serif text-lg">{formatPrice(identity.price)}</span>
                  </div>
                </div>

                {/* Purchase Section */}
                <div className="px-3 pt-2 pb-2 flex-1 flex flex-col justify-center">
                  <div className="flex justify-start items-center mb-2">
                    {/* Acknowledgment */}
                    <div className="text-[9px] text-black text-left font-sans font-light whitespace-nowrap">
                      By proceeding, you acknowledge this is a conceptual transaction.
                    </div>
                  </div>
                  {/* Button Row */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handlePurchase}
                      disabled={isPurchasing}
                      className="py-1.5 px-3 text-xs cursor-pointer border border-black bg-white text-black text-center hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono uppercase"
                    >
                      (Purchase Now)
                    </button>
                    <button
                      onClick={() => {
                        // Add to cart functionality
                      }}
                      className="py-1.5 px-3 text-xs cursor-pointer border border-black bg-white text-black text-center hover:bg-black hover:text-white transition-colors font-mono uppercase"
                    >
                      (Add to Cart)
                    </button>
                  </div>
                </div>
              </div>
              </div>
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
