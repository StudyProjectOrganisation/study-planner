import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";

const envPath = resolve(process.cwd(), "../../.env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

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
		return process.env.NODE_ENV === "production"
			? []
			: [
					{
						source: "/api/:path*",
						destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
					},
				];
	},
};

export default nextConfig;
