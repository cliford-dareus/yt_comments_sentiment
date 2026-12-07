/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
};

export { nextConfig };

// next.config.js
import withVideos from "next-videos";
export default withVideos(nextConfig);
