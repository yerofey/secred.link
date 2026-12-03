import { describe, expect, test } from 'bun:test';
import {
	ALL_TOOLBAR_ACTIONS,
	MOBILE_OVERFLOW_ACTIONS,
	MOBILE_PRIMARY_ACTIONS,
} from '../apps/frontend/src/lib/markdown-toolbar-actions';

const styles = await Bun.file(
	new URL('../apps/frontend/src/composer.css', import.meta.url),
).text();

describe('mobile formatting actions', () => {
	test('keeps the four core actions visible', () => {
		expect(MOBILE_PRIMARY_ACTIONS).toEqual([
			'bold',
			'italic',
			'link',
			'bullet',
		]);
	});

	test('places every remaining action in More exactly once', () => {
		expect(MOBILE_OVERFLOW_ACTIONS).toEqual([
			'strike',
			'code',
			'h2',
			'ordered',
			'quote',
			'fence',
		]);
		expect(
			new Set([...MOBILE_PRIMARY_ACTIONS, ...MOBILE_OVERFLOW_ACTIONS]),
		).toEqual(new Set(ALL_TOOLBAR_ACTIONS));
	});

	test('keeps the compact toolbar visible below a wrapping message header on mobile', () => {
		const mobileStyles = styles.slice(
			styles.indexOf('@media (max-width: 639px)'),
		);
		expect(mobileStyles).toMatch(
			/\.markdown-toolbar__compact\s*\{\s*display: flex;/,
		);
		expect(mobileStyles).toMatch(
			/\.markdown-toolbar__full\s*\{\s*display: none;/,
		);
		expect(styles).toMatch(
			/\.compose-editor-heading\s*\{[^}]*flex-wrap: wrap;/,
		);
	});
});
