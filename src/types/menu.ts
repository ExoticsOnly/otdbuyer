export type Menu = {
	id: number;
	title: string;
	newTab?: boolean;
	path?: string;
	submenu?: Submenu[];
	icon?: React.ReactNode;
};

export type Submenu = {
	id: number;
	title: string;
	newTab?: boolean;
	path: string;
};
