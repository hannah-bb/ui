import { CheckIcon, DownloadSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { PageHeader } from "../components/page-header";

const meta = {
	title: "Navigation/Page Header",
	component: PageHeader,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"A page heading with an `h1` title, an optional description and page-level actions that wrap below the title on narrow screens.",
			},
		},
	},
	tags: ["autodocs"],
	args: {
		title: "Products",
		description: "Manage product catalog and inventory.",
	},
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
	name: "With actions",
	args: {
		actions: (
			<>
				<Button variant="outline">
					<DownloadSimpleIcon data-icon="inline-start" />
					Export
				</Button>
				<Button>
					<PlusIcon data-icon="inline-start" />
					New product
				</Button>
			</>
		),
	},
};

export const TitleOnly: Story = {
	name: "Title only",
	args: { description: undefined },
};

/**
 * A detail page: the record's name as the title and its key facts on the
 * `meta` line (ID, status, the date that matters), actions on the right.
 */
export const DetailPage: Story = {
	name: "Detail page (meta line)",
	args: {
		title: "Summer Sale 2026",
		description: undefined,
		meta: (
			<>
				<span className="text-foreground">CAMP-001</span>
				<Badge variant="success">
					<CheckIcon data-icon="inline-start" />
					Active
				</Badge>
				<span>10.05.–09.06.2026</span>
			</>
		),
		actions: <Button>Map to price rules</Button>,
	},
};
