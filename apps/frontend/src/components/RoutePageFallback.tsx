import { useI18n } from '@/lib/i18n';

export function RoutePageFallback() {
	const { t } = useI18n();

	return (
		<div className="page-shell mx-auto w-full max-w-5xl">
			<span role="status" className="sr-only">
				{t('common.loading')}
			</span>
			<div aria-hidden className="grid gap-3">
				<div className="skeleton-line h-10 w-48 sm:h-12" />
				<div className="skeleton-line h-4 w-2/3 max-w-md" />
			</div>
			<div
				aria-hidden
				className="grid gap-4 rounded-xl border bg-surface p-6 sm:p-8"
			>
				<div className="skeleton-line h-5 w-28" />
				<div className="skeleton-line h-4 w-full max-w-2xl" />
				<div className="skeleton-line h-4 w-3/4 max-w-xl" />
			</div>
		</div>
	);
}
