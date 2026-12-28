import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Page from "../src/app/(home)/page";

const meta = {
	title: "Pages/Home",
	component: Page,
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
