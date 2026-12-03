import type { LocalSecret } from '@secred/shared';

type StorageItemsReader = {
	getAllItems(prefix: string): Record<string, LocalSecret>;
};

export function loadStorageItems(storage: StorageItemsReader) {
	return Object.values(storage.getAllItems('secret_')).sort(
		(a, b) => b.timestamp - a.timestamp,
	);
}
