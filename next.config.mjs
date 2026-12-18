/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: {
    serverComponentsExternalPackages: [
      "postgres",
      "googleapis",
      "@pinecone-database/pinecone",
      "langchain",
      "@langchain/community",
      "@langchain/google-genai",
    ],
  },
};

export { nextConfig };

// next.config.js
import withVideos from "next-videos";
export default withVideos(nextConfig);
