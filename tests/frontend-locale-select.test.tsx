import { afterAll, describe, expect, test } from 'bun:test';
import type { Locale } from '@secred/shared';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LocaleSelect } from '../apps/frontend/src/components/LocaleSelect';
import { I18nProvider } from '../apps/frontend/src/lib/i18n';

const originalLocalStorage = Object.getOwnPropertyDescriptor(
	globalThis,
	'localStorage',
);

function renderLocaleSelect(locale: Locale) {
	Object.defineProperty(globalThis, 'localStorage', {
		configurable: true,
		value: {
			getItem: () => locale,
			setItem: () => undefined,
		},
	});

	const markup = renderToStaticMarkup(
		<I18nProvider>
			<LocaleSelect />
		</I18nProvider>,
	);
	const select = JSDOM.fragment(markup).querySelector('select');
	if (!select) throw new Error('Expected a native language picker');
	return select;
}

afterAll(() => {
	if (originalLocalStorage) {
		Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
	} else {
		Reflect.deleteProperty(globalThis, 'localStorage');
	}
});

describe('LocaleSelect', () => {
	test('shows the active English name', () => {
		const select = renderLocaleSelect('en');
		expect(select.selectedOptions[0]?.textContent).toBe('English');
		expect(select.getAttribute('aria-label')).toBe('Language');
	});

	test('shows the active Russian name and translated accessible name', () => {
		const select = renderLocaleSelect('ru');
		expect(select.selectedOptions[0]?.textContent).toBe('Русский');
		expect(select.getAttribute('aria-label')).toBe('Язык');
	});

	test('tags both menu options with their own language', () => {
		const select = renderLocaleSelect('en');
		expect(
			Array.from(select.options, (option) => [option.value, option.lang]),
		).toEqual([
			['en', 'en'],
			['ru', 'ru'],
		]);
	});
});
