"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

interface Identity {
  id: string;
  name: string;
  type: string;
  origin: string;
  yearsActive: string;
  status: string;
  image: string;
  videoHover?: string;
  price: string;
  description: string;
}

interface IdentityCardProps {
  identity: Identity;
  index: number;
  onHover?: (identity: Identity | null) => void;
  onAddToCart?: (identity: Identity) => void;
}

export default function IdentityCard({ identity, index, onHover, onAddToCart }: IdentityCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link href={`/identity/${identity.id}`} className="block h-full w-full no-underline">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="relative bg-white overflow-hidden crosshair-cursor h-full w-full"
        onMouseEnter={() => {
          setIsHovered(true);
          onHover?.(identity);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          onHover?.(null);
        }}
      >
          {/* Image area */}
          <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
            <img
              src={identity.image}
              alt={identity.name}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Reticle overlay on hover - only over image */}
            {isHovered && (
              <div className="absolute inset-2 pointer-events-none z-10">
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
            )}
          </div>

          {/* Metadata */}
          <div className="p-4 border-t border-black">
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px]">(FILE ID)</p>
                  <p>{identity.id.toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px]">(STATUS)</p>
                  <p className={`${
                    identity.status === "Active" ? "text-federal-blue" :
                    identity.status === "Leaked" ? "text-red-600" :
                    ""
                  }`}>
                    {identity.status.toUpperCase()}
                  </p>
                </div>
              </div>

            </div>
          </div>
      </motion.div>
    </Link>
  );
}

