import type { CSSProperties, Key, ReactNode } from "react";

export type LogoItem =
	| {
			node: ReactNode;
			href?: string;
			title?: string;
			ariaLabel?: string;
			hoverColor?: string;
	  }
	| {
			src: string;
			alt?: string;
			href?: string;
			title?: string;
			srcSet?: string;
			sizes?: string;
			width?: number;
			height?: number;
			hoverColor?: string;
	  };

export interface LogoLoopProps {
	logos: LogoItem[];
	speed?: number;
	direction?: "left" | "right" | "up" | "down";
	width?: number | string;
	logoHeight?: number;
	gap?: number;
	pauseOnHover?: boolean;
	hoverSpeed?: number;
	fadeOut?: boolean;
	fadeOutWidth?: number;
	scaleOnHover?: boolean;
	layout?: "line" | "orbit";
	bend?: number;
	focus?: number;
	magnify?: number;
	tiltX?: number;
	tiltY?: number;
	step?: boolean;
	muted?: number;
	labels?: "none" | "inline" | "below" | "hover";
	draggable?: boolean;
	scrollBoost?: number;
	intro?: boolean;
	renderItem?: (item: LogoItem, key: Key) => ReactNode;
	ariaLabel?: string;
	className?: string;
	style?: CSSProperties;
}

export declare const LogoLoop: (props: LogoLoopProps) => ReactNode;

export default LogoLoop;
