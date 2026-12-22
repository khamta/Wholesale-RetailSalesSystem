import type { NextConfig } from "next";
import { BASE_PATH } from "./src/config/base-path";

const nextConfig: NextConfig = {
  ...(BASE_PATH ? { basePath: BASE_PATH } : {}),
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  images: {
    unoptimized: true,
  },
  // ເຂົ້າທີ່ຮາກ (ເຊັ່ນ http://localhost:3000/ ຫຼື http://<IP>:3021/) → ສົ່ງໄປ /soukstore ອັດຕະໂນມັດ
  async redirects() {
    if (!BASE_PATH) return [];
    return [{ source: "/", destination: BASE_PATH, basePath: false, permanent: false }];
  },
};

export default nextConfig;
