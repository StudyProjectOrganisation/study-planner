import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default function rspackConfig(defaultOptions) {
	return {
		...defaultOptions,
		resolve: {
			...defaultOptions.resolve,
			alias: {
				...defaultOptions.resolve?.alias,
				"@": path.resolve(rootDir, "src"),
			},
		},
	};
}
