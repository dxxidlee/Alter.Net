"use client";

import { motion } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import identitiesData from "@/data/identities.json";

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(true);
  const identityId = searchParams.get("id");
  
  const identity = identitiesData.find((item) => item.id === identityId);

  useEffect(() => {
    // Simulate processing
    const timer = setTimeout(() => {
      setIsProcessing(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <p className="text-xs opacity-60">(ERROR)</p>
          <h1 className="text-2xl font-bold mt-2">TRANSACTION FAILED</h1>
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

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-6">⊛</div>
          <p className="text-xl font-mono">[PROCESSING TRANSACTION<span className="blink">_</span>]</p>
          <div className="mt-8 text-xs opacity-60 space-y-2">
            <p>[VERIFYING IDENTITY DATA...]</p>
            <p>[INITIATING BLOCKCHAIN TRANSFER...]</p>
            <p>[GENERATING ACCESS CREDENTIALS...]</p>
          </div>

          {/* Progress bar */}
          <div className="mt-12 w-64 h-1 bg-gray-200 mx-auto relative overflow-hidden">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2, ease: "linear" }}
              className="absolute inset-y-0 w-1/3 bg-federal-blue"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}`;
  const timestamp = new Date().toISOString();

  return (
    <div className="bg-white">
      <div className="px-8 py-12 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Success header */}
          <div className="border border-black p-8 mb-8 bg-white relative">
            <div className="absolute -top-4 -right-4 bg-federal-blue text-white px-6 py-2 text-xs font-mono">
              APPROVED
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl text-federal-blue">✓</div>
              <div>
                <p className="text-xs opacity-60 font-mono">(STATUS)</p>
                <h1 className="text-3xl font-sans font-light mt-1">Transaction Complete</h1>
              </div>
            </div>

            <p className="text-sm opacity-80 font-serif font-light">
              Identity successfully acquired. Access credentials have been generated. 
              Your transaction has been recorded in the system ledger.
            </p>
          </div>

          {/* Transaction details */}
          <div className="border border-black p-8 mb-8 font-mono text-sm">
            <p className="text-xs opacity-60 mb-4">(TRANSACTION DETAILS)</p>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-black/20">
                <div>
                  <p className="text-xs opacity-60">(TRANSACTION ID)</p>
                  <p className="mt-1 font-bold">{transactionId}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-60">(TIMESTAMP)</p>
                  <p className="mt-1">{new Date(timestamp).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <p className="text-xs opacity-60">(IDENTITY ACQUIRED)</p>
                <p className="mt-1 text-lg font-bold">{identity.name}</p>
                <p className="text-xs opacity-60 mt-1">{identity.type}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs opacity-60">(FILE ID)</p>
                  <p className="mt-1">{identity.id.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs opacity-60">(AMOUNT PAID)</p>
                  <p className="mt-1 font-bold">{identity.price}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Generated credentials */}
          <div className="border border-black p-8 mb-8 bg-gray-50">
            <p className="text-xs opacity-60 mb-4">(ACCESS CREDENTIALS)</p>
            
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center py-2 border-b border-black/10">
                <span className="opacity-60">USERNAME:</span>
                <span className="font-bold">{identity.name.toLowerCase().replace(" ", ".")}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-black/10">
                <span className="opacity-60">PASSWORD:</span>
                <span className="font-bold">••••••••••••</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-black/10">
                <span className="opacity-60">ACCESS TOKEN:</span>
                <span className="font-bold">
                  {Math.random().toString(36).substring(2, 15).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="opacity-60">BLOCKCHAIN HASH:</span>
                <span className="font-bold text-[10px]">
                  0x{Math.random().toString(16).substring(2, 18)}...
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <button
              onClick={() => alert("PDF download simulated - this is a conceptual project")}
              className="w-full bg-black text-white py-4 text-sm tracking-widest hover:bg-federal-blue transition-colors"
            >
              [DOWNLOAD IDENTITY PACKAGE] ↓
            </button>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => router.push("/")}
                className="border border-black py-3 text-xs hover:bg-black hover:text-white transition-colors"
              >
                ← RETURN TO ARCHIVE
              </button>
              <button
                onClick={() => router.push("/")}
                className="border border-black py-3 text-xs opacity-60 hover:opacity-100 transition-opacity"
              >
                HOME
              </button>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 border border-black p-4 text-[10px] text-center opacity-40 font-mono">
            <p>
              (REMINDER: THIS IS A CONCEPTUAL ART PROJECT • NO ACTUAL TRANSACTION OCCURRED • 
              ALL DATA IS FICTIONAL AND FOR DEMONSTRATION PURPOSES ONLY)
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

