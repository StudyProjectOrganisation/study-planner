import type { NextConfig } from "next";
import { env } from "@/config/config";

const nextConfig: NextConfig = {
	transpilePackages: ["@study-planner/shared"],
	cacheComponents: true,
	partialPrefetching: true,
	reactCompiler: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
	async rewrites() {
		return [
			{
				source: "/api/:path*",
				destination: `${env.apiUrl}/:path*`,
			},
		];
	},
};

export default nextConfig;
