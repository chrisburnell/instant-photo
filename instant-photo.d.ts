export default class InstantPhoto extends HTMLElement {
	static define(tagName?: string): void;
	static readonly css: string;
	connectedCallback(): void;
	initTemplate(): void;
	observer?: IntersectionObserver;
}

export interface InstantPhotoAttributes {
	text?: string;
	notext?: boolean | "true" | "false";
	develop?: boolean | "true" | "false";
	threshold?: string | number;
}

declare global {
	interface HTMLElementTagNameMap {
		"instant-photo": InstantPhoto;
	}
}
