/**
 * @tag instant-photo
 * @summary A Web Component for presenting an img like an instant photograph.
 * @attr {string} text - Overrides the caption text, otherwise falling back to the child `<img>`’s `alt` attribute.
 * @attr {boolean} notext - Suppresses the caption.
 * @attr {boolean} develop - Enables a fade-in animation once the photograph scrolls into view.
 * @attr {number} threshold - IntersectionObserver threshold (0-1) used by `develop`. Default: 0.333.
 */
export default class InstantPhoto extends HTMLElement {
	/**
	 * @param {string} [tagName="instant-photo"]
	 */
	static define(tagName) {
		if ("customElements" in window) {
			customElements.define(tagName || "instant-photo", InstantPhoto);
		}
	}

	/**
	 * @type {string}
	 * @readonly
	 */
	static css = `
		:host {
			background-color: var(--instant-photo-background-color, #121212);
			display: inline-block;
			border-width: 0.2in 0.2in 0.9in 0.2in;
			border-style: solid;
			border-color: var(--instant-photo-border-color, #ededed);
			position: relative;
		}
		::slotted(img) {
			inline-size: 3.1in;
			block-size: 3.1in;
			display: block;
			object-fit: cover;
			object-position: center;
		}
		span {
			color: var(--instant-photo-color, var(--instant-photo-background-color, #121212));
			display: grid;
			inline-size: 100%;
			block-size: 0.9in;
			place-items: center;
			position: absolute;
			top: 100%;
			font-family: var(--instant-photo-font-family, cursive);
			font-size: var(--instant-photo-font-size, 20px);
			line-height: var(--instant-photo-line-height, 1.5);
			text-align: center;
		}
		@media (prefers-reduced-motion: no-preference) {
			:host([develop]) ::slotted(img) {
				opacity: 0;
				filter: contrast(0%) saturate(50%);
			}
			:host([visible]) ::slotted(img) {
				animation: fadein var(--instant-photo-develop-duration, 10s) linear var(--instant-photo-develop-delay, 1s) forwards;
			}
		}
		@keyframes fadein {
			50% {
				opacity: 1;
				filter: contrast(67%) saturate(80%);
			}
			100% {
				opacity: 1;
				filter: contrast(100%) saturate(100%);
			}
		}
	`;

	/**
	 * @inheritdoc
	 */
	connectedCallback() {
		if (!this.querySelector("img").getAttribute("src")) {
			console.error(`Missing \`src\` attribute!`, this);
			return;
		}

		this.initTemplate();
	}

	/**
	 * @returns {void}
	 */
	initTemplate() {
		if (this.shadowRoot) {
			return;
		}

		const img = this.querySelector("img");
		const span = document.createElement("span");
		span.textContent = this.hasAttribute("text")
			? this.getAttribute("text")
			: img.getAttribute("alt");

		this.attachShadow({ mode: "open" });

		if (typeof CSSStyleSheet === "function") {
			let sheet = new CSSStyleSheet();
			sheet.replaceSync(InstantPhoto.css);
			this.shadowRoot.adoptedStyleSheets = [sheet];
		}

		let template = document.createElement("template");
		template.innerHTML = `<slot></slot>`;
		this.shadowRoot.appendChild(template.content.cloneNode(true));

		if (!this.hasAttribute("notext")) {
			this.shadowRoot.appendChild(span);
		}

		const threshold = Math.min(
			Math.max(Number(this.getAttribute("threshold") || 0.333), 0),
			1,
		);

		if (this.hasAttribute("develop")) {
			if (typeof IntersectionObserver === "function") {
				const observer = (this.observer = new IntersectionObserver(
					(entries, observer) => {
						if (entries[0].intersectionRatio > threshold) {
							this.setAttribute("visible", true);
							observer.unobserve(this);
						}
					},
					{ threshold: threshold },
				));
				observer.observe(this);
			} else {
				this.setAttribute("visible", true);
			}
		}
	}
}

if (!new URL(import.meta.url).searchParams.has("nodefine")) {
	InstantPhoto.define();
}
