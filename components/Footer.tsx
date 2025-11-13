export default function Footer() {
  return (
    <footer className="border-t border-black bg-white mt-auto">
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          {/* Left: File info */}
          <div>
            <p className="opacity-60 mb-2 font-mono">(DOCUMENT INFO)</p>
            <p className="font-mono">FILE-SYSTEM-2025</p>
            <p className="opacity-60 mt-1 font-mono">Version 1.0.0</p>
          </div>

          {/* Center: Legal */}
          <div>
            <p className="opacity-60 mb-2 font-mono">(DISCLAIMER)</p>
            <p className="text-[10px] leading-relaxed font-serif font-light">
              This is a conceptual art project exploring digital identity commodification. 
              No actual identities are for sale. All data is fictional.
            </p>
          </div>

          {/* Right: Technical */}
          <div className="text-right">
            <p className="opacity-60 mb-2 font-mono">(FILE CODE)</p>
            <p className="font-mono">[A]-[B]-[C]</p>
            <p className="opacity-60 mt-1 font-mono">© 2025 I+DENTITY</p>
            <p className="text-[10px] mt-2 opacity-40 font-serif font-light">
              Designed by David Lee
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-4 border-t border-black/10 flex justify-between items-center text-[10px] opacity-40 font-mono">
          <p>CLASSIFIED ARCHIVE SYSTEM</p>
          <p>STATUS: OPERATIONAL</p>
        </div>
      </div>
    </footer>
  );
}

