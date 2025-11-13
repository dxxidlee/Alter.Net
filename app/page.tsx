"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import IdentityCard from "@/components/IdentityCard";
import identitiesData from "@/data/identities.json";

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [currentTime, setCurrentTime] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("relevance");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [hoveredIdentity, setHoveredIdentity] = useState<any | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridHeight, setGridHeight] = useState(0);
  const [rowHeights, setRowHeights] = useState<number[]>([]);
  const topSectionRef = useRef<HTMLDivElement>(null);
  const [dividerTop, setDividerTop] = useState(0);

  // Read category from URL query parameter on mount
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(decodeURIComponent(categoryParam));
    }
  }, [searchParams]);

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

  // Filter identities based on selected category
  const filteredIdentities = useMemo(() => {
    return selectedCategory
      ? identitiesData.filter((identity: any) => identity.category === selectedCategory)
      : identitiesData;
  }, [selectedCategory]);

  // Measure grid height for vertical lines
  useEffect(() => {
    const updateGridHeight = () => {
      if (gridRef.current && gridRef.current.children.length > 0) {
        const height = gridRef.current.offsetHeight;
        setGridHeight(height);
        
        // Calculate exact height before last row by measuring the position of the last row's first item
        const totalRows = Math.ceil(filteredIdentities.length / 4);
        const itemsInLastRow = filteredIdentities.length % 4 || 4;
        const firstItemOfLastRowIndex = (totalRows - 1) * 4;
        
        if (totalRows > 1 && gridRef.current.children[firstItemOfLastRowIndex]) {
          const lastRowFirstItem = gridRef.current.children[firstItemOfLastRowIndex] as HTMLElement;
          const heightBeforeLastRow = lastRowFirstItem.offsetTop;
          setRowHeights([heightBeforeLastRow, height]);
        } else {
          setRowHeights([height, height]);
        }
      }
    };

    updateGridHeight();
    const resizeObserver = new ResizeObserver(updateGridHeight);
    if (gridRef.current) {
      resizeObserver.observe(gridRef.current);
    }
    const timeout = setTimeout(updateGridHeight, 300);

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeout);
    };
  }, [filteredIdentities.length]);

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
          <div className="px-3 pt-3 pb-3 flex-1 flex items-center justify-center relative overflow-hidden">
            {/* Zoomed image preview on hover */}
            {hoveredIdentity && (
              <div className="absolute inset-0 overflow-hidden z-0">
                <img 
                  src={hoveredIdentity.image} 
                  alt={hoveredIdentity.name}
                  className="w-full h-full object-cover"
                  style={{ transform: 'scale(1.2)', transformOrigin: 'center' }}
                />
              </div>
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-xs font-mono uppercase"
            placeholder=""
            style={{ textTransform: 'uppercase' }}
          />
          <button className="text-xs font-mono">(GO)</button>
        </div>

        {/* Sort Dropdown */}
        <div className="col-span-3 p-3 flex items-center gap-3">
          <p className="text-xs font-mono">(SORT)</p>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="flex-1 bg-transparent outline-none text-xs font-mono cursor-pointer border-0 appearance-none uppercase"
            style={{ backgroundColor: 'transparent', background: 'none', textTransform: 'uppercase' }}
          >
            <option value="relevance">RELEVANCE</option>
            <option value="price-low">PRICE: LOW TO HIGH</option>
            <option value="price-high">PRICE: HIGH TO LOW</option>
            <option value="name-az">NAME: A TO Z</option>
            <option value="name-za">NAME: Z TO A</option>
          </select>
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
                    className={`hover:opacity-60 cursor-pointer py-0.5 ${selectedCategory === category.name ? 'opacity-100 font-medium' : ''}`}
                    onClick={() => {
                      const newCategory = selectedCategory === category.name ? null : category.name;
                      setSelectedCategory(newCategory);
                      // Update URL
                      if (newCategory) {
                        router.push(`/?category=${encodeURIComponent(newCategory)}`);
                      } else {
                        router.push('/');
                      }
                    }}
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

        {/* Right Side - Product Grid (Scrollable) */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="border-r border-b border-black">
            {/* Scrollable product container - shows 1 row at a time */}
            <div className="overflow-y-auto h-[500px] w-full relative" style={{ 
              scrollbarGutter: 'stable',
              boxSizing: 'border-box',
              margin: 0,
              padding: 0,
              overscrollBehavior: 'none',
              WebkitOverflowScrolling: 'touch'
            }}>
              <div className="relative" style={{ width: '100%' }}>
                <div 
                  ref={gridRef}
                  className="relative"
                  style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    width: '100%',
                    margin: 0,
                    padding: 0,
                    boxSizing: 'border-box',
                    minWidth: 0
                  }}
                >
                {filteredIdentities.map((identity, index) => {
                  return (
                    <div 
                      key={identity.id}
                      className="border-b border-r border-black"
                      style={{ 
                        margin: 0,
                        padding: 0,
                        boxSizing: 'border-box',
                        minWidth: 0
                      }}
                    >
                      <IdentityCard 
                        identity={identity} 
                        index={index}
                        onHover={(item) => setHoveredIdentity(item)}
                        onAddToCart={(identity) => {
                          if (!cartItems.find(item => item.id === identity.id)) {
                            setCartItems([...cartItems, identity]);
                          }
                        }}
                      />
                    </div>
                  );
                })}
                </div>
              </div>
            </div>

            {/* Disclaimer - visible below first row */}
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
