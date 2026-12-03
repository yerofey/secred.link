import { expect, spyOn, test } from 'bun:test';
import { getAccessKeyHashes, makeAccessKey } from '@secred/shared';
import { JSDOM } from 'jsdom';
import { act, StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ApiRequestError, api } from '../apps/frontend/src/lib/api';
import { I18nProvider } from '../apps/frontend/src/lib/i18n';
import {
	readLocalSecret,
	saveLocalSecret,
} from '../apps/frontend/src/lib/storage';
import { ViewSecret } from '../apps/frontend/src/pages/ViewSecret';

test('opening a link waits for consent and preserves its saved key on temporary errors', async () => {
	const dom = new JSDOM('', { url: 'http://localhost/' });
	const globals = {
		window: dom.window,
		document: dom.window.document,
		localStorage: dom.window.localStorage,
		IS_REACT_ACT_ENVIRONMENT: true,
	};
	const original = Object.fromEntries(
		Object.keys(globals).map((key) => [
			key,
			Object.getOwnPropertyDescriptor(globalThis, key),
		]),
	);
	for (const [key, value] of Object.entries(globals)) {
		Object.defineProperty(globalThis, key, {
			configurable: true,
			writable: true,
			value,
		});
	}
	const accessKey = makeAccessKey();
	const { sid, accessKeyHash2 } = getAccessKeyHashes(accessKey);
	const getSecret = spyOn(api, 'getSecret')
		.mockRejectedValueOnce(new ApiRequestError(503))
		.mockRejectedValueOnce(new ApiRequestError(404));
	const { createRoot } = await import('react-dom/client');
	const main = document.body.appendChild(document.createElement('main'));
	const root = createRoot(main);
	try {
		saveLocalSecret(
			{
				sid,
				keys: { accessKey },
				isOwner: false,
				hasPassword: false,
				isBurnable: true,
				timestamp: Date.now(),
				v: '1',
			},
			60,
		);
		localStorage.setItem('locale', 'en');
		await act(async () =>
			root.render(
				<StrictMode>
					<MemoryRouter initialEntries={[`/view#${accessKey}`]}>
						<I18nProvider>
							<ViewSecret />
						</I18nProvider>
					</MemoryRouter>
				</StrictMode>,
			),
		);
		expect(getSecret).not.toHaveBeenCalled();
		const openButton = main.querySelector('button');
		if (!openButton) throw new Error('Open button missing');
		expect(openButton.textContent).toBe('Open secret');
		await act(async () => openButton.click());
		expect(getSecret).toHaveBeenCalledTimes(1);
		expect(getSecret).toHaveBeenCalledWith(accessKeyHash2);
		expect(main.querySelector('[role="alert"]')).not.toBeNull();
		expect(readLocalSecret(sid)?.keys.accessKey).toBe(accessKey);
		await act(async () => openButton.click());
		expect(main.querySelector('h1')?.textContent).toBe('Secret unavailable');
		expect(readLocalSecret(sid)).toBeNull();
	} finally {
		await act(async () => root.unmount());
		getSecret.mockRestore();
		for (const [key, descriptor] of Object.entries(original)) {
			if (descriptor) Object.defineProperty(globalThis, key, descriptor);
			else Reflect.deleteProperty(globalThis, key);
		}
		dom.window.close();
	}
});
