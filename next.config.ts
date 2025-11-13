import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['@mediapipe/face_mesh', '@mediapipe/camera_utils'],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
      
      // Ensure MediaPipe packages are not tree-shaken or optimized away
      config.optimization = {
        ...config.optimization,
        usedExports: false,
        sideEffects: true,
      };
    }
    return config;
  },
};

export default nextConfig;

