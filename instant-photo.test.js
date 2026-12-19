import { parseHTML } from "linkedom";
import assert from "node:assert/strict";
import { afterEach, before, describe, it } from "node:test";

describe("<instant-photo> Web Component", () => {
	let window, document, customElements, HTMLElement, DocumentFragment, Event;

	const defaultBody = `<instant-photo><img src="example.jpg" alt="An example photograph"></instant-photo>`;

	before(async () => {
		window = global.window = parseHTML(`
			<!DOCTYPE html>
			<html>
				<body>
					${defaultBody}
				</body>
			</html>
		`);
		DocumentFragment = global.DocumentFragment = window.DocumentFragment;
		document = global.document = window.document;
		customElements = global.customElements = window.customElements;
		Event = global.Event = window.Event;
		HTMLElement = global.HTMLElement = window.HTMLElement;

		await import("./instant-photo.js");
	});

	afterEach(() => {
		document.body.innerHTML = defaultBody;
	});

	it("Should be defined in the customElements registry", () => {
		assert.strictEqual(!!customElements.get("instant-photo"), true);
	});

	it("Should log an error and skip rendering when the `img` has no `src`", () => {
		const originalConsoleError = console.error;
		let called = false;
		console.error = () => {
			called = true;
		};

		document.body.innerHTML = `<instant-photo><img alt="No source"></instant-photo>`;

		console.error = originalConsoleError;

		const customElement = document.querySelector("instant-photo");
		assert.strictEqual(called, true);
		assert.strictEqual(!!customElement.shadowRoot, false);
	});

	it("Should render a caption span using the `img`’s `alt` attribute by default", () => {
		const customElement = document.querySelector("instant-photo");

		const spanElement = customElement.shadowRoot.querySelector("span");
		assert.strictEqual(spanElement.textContent, "An example photograph");
	});

	it("Should render a caption span using the `text` attribute when present", () => {
		document.body.innerHTML = `<instant-photo text="Custom caption"><img src="example.jpg" alt="An example photograph"></instant-photo>`;
		const customElement = document.querySelector("instant-photo");

		const spanElement = customElement.shadowRoot.querySelector("span");
		assert.strictEqual(spanElement.textContent, "Custom caption");
	});

	it("Should suppress the caption span when `notext` is present", () => {
		document.body.innerHTML = `<instant-photo notext><img src="example.jpg" alt="An example photograph"></instant-photo>`;
		const customElement = document.querySelector("instant-photo");

		const spanElement = customElement.shadowRoot.querySelector("span");
		assert.strictEqual(!!spanElement, false);
	});
});
