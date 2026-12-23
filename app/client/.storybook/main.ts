import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/nextjs-vite/node";
import tailwindcss from "@tailwindcss/vite";

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that are set up within a monorepo.
 */
function getAbsolutePath(value: string) {
	return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
export default defineMain({
	stories: ["../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
	addons: [],
	framework: getAbsolutePath("@storybook/nextjs-vite"),
	staticDirs: ["../public"],
	viteFinal: async (config) => {
		config.plugins = [...(config.plugins ?? []), tailwindcss()];
		return config;
	},
});
