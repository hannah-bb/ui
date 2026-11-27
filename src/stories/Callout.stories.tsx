import { TrashIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../components/button";
import { Callout } from "../components/callout";
import { CheckboxWithLabel } from "../components/checkbox";

const meta = {
	title: "Overlays and Feedback/Callout",
	component: Callout,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					'One tinted line that states the outcome of the current settings, right above the action it leads to. Wrap the key figures in `<strong>`. `tone="destructive"` when the outcome is total or cannot be undone. Put it in an `aria-live` region when it updates as the settings change.',
			},
		},
	},
	tags: ["autodocs"],
	args: {
		children: (
			<>
				<strong>412</strong> of 12.438 products will be deleted ·{" "}
				<strong>12.026</strong> stay
			</>
		),
	},
	decorators: [
		(Story) => (
			<div className="fui:max-w-xl">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The outcome is total or cannot be undone. */
export const Destructive: Story = {
	args: {
		tone: "destructive",
		children: (
			<>
				<strong>All 12.438 products</strong> will be deleted. None stay.
			</>
		),
	},
};

/** The one summary a page leads with, in the dashboard's blue gradient. */
export const Accent: Story = {
	args: {
		tone: "accent",
		children: (
			<>
				<strong>3</strong> unique error types · <strong>57</strong> occurrences
				in total
			</>
		),
	},
};

/** Nothing matches: say so instead of "0 of …". */
export const NothingToDo: Story = {
	name: "Nothing to do",
	args: {
		children:
			"No product was last imported before this time. Nothing to delete.",
	},
};

/** Between the settings and the action, with the count in the button. */
export const InContext: Story = {
	name: "In context",
	render: (args) => (
		<div className="fui:flex fui:flex-col fui:gap-4">
			<CheckboxWithLabel label="Also delete product reports" />
			<div aria-live="polite">
				<Callout {...args} />
			</div>
			<div>
				<Button variant="destructive">
					<TrashIcon />
					Delete 412 products…
				</Button>
			</div>
		</div>
	),
};
