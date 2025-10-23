"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SidebarItem {
	id?: number;
	path: string;
	icon: React.ReactNode;
	title: string;
	comingSoon?: boolean;
}

interface SidebarProps {
	sidebarData?: SidebarItem[];
	sidebarOthersData?: SidebarItem[];
	sidebarRef?: React.RefObject<HTMLDivElement>;
}

export default function Sidebar({
	sidebarOthersData,
	sidebarData,
	sidebarRef,
}: SidebarProps) {
	const pathname = usePathname();

	return (
		<div
			ref={sidebarRef}
			className='flex h-full flex-col border-r border-border bg-background px-6 py-10'
		>
			{/* Logo */}
			<Link href='/' className='mb-10 inline-block'>
				<Image
					src={"/images/logo/logo.svg"}
					alt='logo'
					className='hidden dark:block'
					width={160}
					height={24}
					priority
				/>
				<Image
					src={"/images/logo/logo-light.svg"}
					alt='logo'
					className='block dark:hidden'
					width={190}
					height={32}
					priority
				/>
			</Link>

			{/* Main Menu */}
			{sidebarData && sidebarData.length > 0 && (
				<nav className='mb-6'>
					<h3 className='mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground'>
						Main menu
					</h3>
					<ul className='space-y-1'>
						{sidebarData.map((item, key) => {
							const isActive = pathname === item.path;

							return (
								<li key={key}>
									<Link
										href={item.path}
										className={cn(
											"flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition-colors",
											isActive
												? "bg-primary/10 text-primary dark:bg-white/10 dark:text-white"
												: "text-foreground/80 hover:bg-primary/10 hover:text-primary dark:text-muted-foreground dark:hover:bg-white/10 dark:hover:text-white"
										)}
									>
										<span className='flex h-6 w-6 items-center justify-center'>
											{item.icon}
										</span>
										<span className='flex-1'>{item.title}</span>

										{item.comingSoon && (
											<Badge
												variant="secondary"
												className={cn(
													"text-xs",
													isActive
														? "bg-white/10 text-white hover:bg-white/10"
														: "bg-primary/10 text-primary hover:bg-primary/10"
												)}
											>
												Soon
											</Badge>
										)}
									</Link>
								</li>
							);
						})}
					</ul>
				</nav>
			)}

			{/* Others Menu */}
			{sidebarOthersData && sidebarOthersData.length > 0 && (
				<nav>
					<h3 className='mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground'>
						Others
					</h3>
					<ul className='space-y-1'>
						{sidebarOthersData.map((item) => {
							const isActive = pathname === item.path;

							return (
								<li key={item.id}>
									<Link
										href={item.path}
										className={cn(
											"flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition-colors",
											isActive
												? "bg-primary/10 text-primary dark:bg-white/10 dark:text-white"
												: "text-foreground/80 hover:bg-primary/10 hover:text-primary dark:text-muted-foreground dark:hover:bg-white/10 dark:hover:text-white"
										)}
									>
										<span className='flex h-6 w-6 items-center justify-center'>
											{item.icon}
										</span>
										<span className='flex-1'>{item.title}</span>
									</Link>
								</li>
							);
						})}
					</ul>
				</nav>
			)}
		</div>
	);
}
