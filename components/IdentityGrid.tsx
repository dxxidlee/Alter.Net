"use client";

import IdentityCard from "./IdentityCard";
import identitiesData from "@/data/identities.json";

export default function IdentityGrid() {
  return (
    <div>
      {/* Header */}
      <div className="mb-12 border border-black p-6 bg-white">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs opacity-60 mb-2 font-mono">(SECTION)</p>
            <h2 className="text-3xl font-sans font-light">Identity Archive</h2>
            <p className="text-xs mt-2 opacity-60 font-mono">(AVAILABLE UNITS: {identitiesData.length})</p>
          </div>
          <div className="text-right text-xs">
            <p className="opacity-60 font-mono">(CLASSIFICATION)</p>
            <p className="font-mono mt-1">PUBLIC ACCESS</p>
            <p className="opacity-60 mt-2 font-mono">(UPDATED)</p>
            <p className="mt-1 font-mono">2025-11-06</p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {identitiesData.map((identity, index) => (
          <IdentityCard key={identity.id} identity={identity} index={index} />
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-12 border border-black p-4 bg-white text-xs text-center opacity-60 font-mono">
        <p>(END OF CATALOG) • (REFRESH FOR NEW ENTRIES) • (FILE SYSTEM v1.0)</p>
      </div>
    </div>
  );
}

