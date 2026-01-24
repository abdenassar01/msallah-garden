import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: process.env.MINIO_ENDPOINT || 'oplala-minio-bl7wrs-fcc3f1-167-114-169-43.traefik.me',
        port: process.env.MINIO_PORT || '9000',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
