import type { NextConfig } from "next";
import { appConfig } from "@/config/config";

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
		return appConfig.nodeEnv === "production"
			? []
			: [
					{
						source: "/api/:path*",
						destination: `${appConfig.apiUrl}/:path*`,
					},
				];
	},
};

export default nextConfig;
