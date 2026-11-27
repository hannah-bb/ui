import { CloudArrowUpIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Banner } from "../components/banner";

const meta = {
	title: "Overlays and Feedback/Banner",
	component: Banner,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					'An inline notice about something ongoing, above the content it concerns: a light tint, the `icon` in a white circle, the `title` with `meta` beside it, a one-line detail as `children` and an `aside` on the right. `tone="destructive"` when the process is stuck. Announced as a `status`, as it updates in place.',
			},
		},
	},
	tags: ["autodocs"],
	args: {
		icon: CloudArrowUpIcon,
		title: "DFO upload in progress",
		meta: "BATCH-004",
		aside: "since 20.05.2025, 01:50",
		children:
			"4 files staged (6.0 MB) · discount: 2 (4.5 MB) · discount-line: 2 (1.5 MB)",
	},
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The process is stuck and needs someone. */
export const Destructive: Story = {
	args: {
		tone: "destructive",
		children: (
			<>
				4 files staged (6.0 MB) ·{" "}
				<span className="fui:font-medium fui:text-destructive">
					Stranded — no import was triggered for this batch.
				</span>
			</>
		),
	},
};
