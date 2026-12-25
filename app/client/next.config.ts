import type { NextConfig } from "next";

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
		if (process.env.NODE_ENV === "production") return [];
		return [
			{
				source: "/api/:path*",
				destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
			},
		];
	},
};

export default nextConfig;
