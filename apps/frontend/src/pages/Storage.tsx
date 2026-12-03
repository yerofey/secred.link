import {
	Archive,
	ArrowRight,
	FileKey2,
	Flame,
	KeyRound,
	LockKeyhole,
	Paperclip,
	Plus,
	Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { secretStorage } from '@/lib/storage';
import { loadStorageItems } from '@/lib/storage-page-state';

export function Storage() {
	const { locale, t } = useI18n();
	const [items, setItems] = useState(() => loadStorageItems(secretStorage()));
	const dateFormat = new Intl.DateTimeFormat(locale, {
		dateStyle: 'medium',
		timeStyle: 'short',
	});

	const clear = () => {
		if (window.confirm(t('storage.clear_confirm'))) {
			const storage = secretStorage();
			storage.removeAllItems('secret_');
			setItems(loadStorageItems(storage));
		}
	};

	return (
		<div className="page-shell mx-auto w-full max-w-5xl">
			<header className="grid gap-3">
				<h1 className="page-title">{t('storage.title')}</h1>
				<p className="page-subtitle">{t('storage.on_device')}</p>
			</header>
			{items.length ? (
				<div className="grid gap-4">
					<ul className="divide-y divide-border rounded-xl border bg-surface">
						{items.map((item) => (
							<li key={item.sid}>
								<Link
									className="group flex min-h-20 items-center gap-3 rounded-xl px-4 py-4 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-ring sm:gap-5 sm:px-6"
									to={{ pathname: '/view', hash: item.keys.accessKey }}
								>
									<FileKey2
										aria-hidden
										className="size-5 shrink-0 text-primary"
									/>
									<div className="min-w-0 grow">
										<div className="flex flex-wrap items-baseline gap-x-2">
											<span className="font-semibold">
												{t('common.secret')}
											</span>
											<span className="font-mono text-xs text-muted-foreground">
												#{item.sid.slice(0, 8)}
											</span>
										</div>
										<div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
											<span>{dateFormat.format(item.timestamp)}</span>
											<span className="inline-flex items-center gap-1.5">
												{item.hasPassword ? (
													<LockKeyhole aria-hidden className="size-3.5" />
												) : null}
												{t(
													item.hasPassword
														? 'storage.protected'
														: 'storage.not_protected',
												)}
											</span>
											{item.isBurnable && (
												<span className="inline-flex items-center gap-1.5">
													<Flame aria-hidden className="size-3.5" />
													{t('home.form.burnable')}
												</span>
											)}
											{item.attachmentCount ? (
												<span className="inline-flex items-center gap-1">
													<Paperclip aria-hidden className="size-3.5" />
													<span className="sr-only">
														{t('storage.attachments')}
													</span>
													{item.attachmentCount}
												</span>
											) : null}
										</div>
									</div>
									<ArrowRight
										aria-hidden
										className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
									/>
								</Link>
							</li>
						))}
					</ul>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="justify-self-end"
						onClick={clear}
					>
						<Trash2 aria-hidden />
						{t('storage.clean')}
					</Button>
				</div>
			) : (
				<section className="grid justify-items-start gap-5 rounded-xl border bg-surface p-6 sm:p-10">
					<div
						aria-hidden
						className="relative flex size-16 items-center justify-center rounded-xl bg-accent text-primary"
					>
						<Archive className="size-8" strokeWidth={1.5} />
						<KeyRound className="absolute -right-1 -bottom-1 size-7 rounded-full border-2 border-surface bg-primary p-1 text-primary-foreground" />
					</div>
					<div className="grid max-w-md gap-2">
						<h2 className="text-xl font-semibold">{t('storage.empty')}</h2>
						<p className="text-sm leading-relaxed text-muted-foreground">
							{t('storage.empty_hint')}
						</p>
					</div>
					<Button asChild>
						<Link to="/">
							<Plus aria-hidden />
							{t('storage.empty_cta')}
						</Link>
					</Button>
				</section>
			)}
		</div>
	);
}
