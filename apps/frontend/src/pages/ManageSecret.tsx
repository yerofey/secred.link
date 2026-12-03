import type { LocalSecret } from '@secred/shared';
import {
	Check,
	Copy,
	Flame,
	Link2,
	LockKeyhole,
	Paperclip,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/lib/i18n';
import {
	getCurrentManageSecret,
	getManageIntroKeys,
	type ResolvedManageState,
} from '@/lib/manage-page-state';
import { readLocalSecret } from '@/lib/storage';
import './secret-pages.css';

export function ManageSecret() {
	const { t } = useI18n();
	const sid = useLocation().hash.slice(1);
	const [resolvedState, setResolvedState] =
		useState<ResolvedManageState<LocalSecret> | null>(null);
	const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>(
		'idle',
	);
	const inputRef = useRef<HTMLInputElement>(null);
	useEffect(() => {
		setResolvedState({ sid, secret: sid ? readLocalSecret(sid) : null });
		setCopyState('idle');
	}, [sid]);
	const secret = getCurrentManageSecret(sid, resolvedState);
	const shareLink = secret?.keys.accessKey
		? `${window.location.origin}/view#${secret.keys.accessKey}`
		: '';

	useEffect(() => {
		if (copyState !== 'copied') return;
		const timer = window.setTimeout(() => setCopyState('idle'), 2600);
		return () => window.clearTimeout(timer);
	}, [copyState]);

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(shareLink);
			setCopyState('copied');
		} catch {
			inputRef.current?.focus();
			inputRef.current?.select();
			setCopyState('manual');
		}
	};

	if (secret === undefined) {
		return (
			<div className="secret-route" role="status">
				{t('common.loading')}…
			</div>
		);
	}
	const intro = getManageIntroKeys(secret !== null);
	return (
		<div className="secret-route">
			<header className="secret-heading">
				<h1 className="page-title">{t(intro.titleKey)}</h1>
				<p>{t(intro.subtitleKey)}</p>
			</header>
			{secret ? (
				<>
					<section className="secret-panel" aria-labelledby="share-label">
						<Label
							id="share-label"
							htmlFor="share-link"
							className="secret-label"
						>
							<Link2 aria-hidden />
							{t('manage.share_link')}
						</Label>
						<div className="secret-input-row">
							<Input
								ref={inputRef}
								id="share-link"
								value={shareLink}
								readOnly
								onFocus={(event) => event.currentTarget.select()}
								className="min-w-0 font-mono text-sm"
							/>
							<Button onClick={() => void copyLink()}>
								{copyState === 'copied' ? (
									<Check aria-hidden />
								) : (
									<Copy aria-hidden />
								)}
								{t(
									copyState === 'copied' ? 'manage.copied' : 'manage.copy_link',
								)}
							</Button>
						</div>
						<p
							className={copyState === 'manual' ? 'secret-detail' : 'sr-only'}
							role="status"
						>
							{copyState === 'manual'
								? t('manage.manual_copy')
								: copyState === 'copied'
									? t('manage.copied')
									: ''}
						</p>
						{secret.hasPassword ||
						secret.isBurnable ||
						secret.attachmentCount ? (
							<ul className="secret-properties">
								{secret.hasPassword && (
									<li>
										<LockKeyhole aria-hidden />
										{t('manage.badge_password')}
									</li>
								)}
								{secret.isBurnable && (
									<li>
										<Flame aria-hidden />
										{t('manage.badge_burn')}
									</li>
								)}
								{Boolean(secret.attachmentCount) && (
									<li>
										<Paperclip aria-hidden />
										{t('manage.badge_attachment')}
									</li>
								)}
							</ul>
						) : null}
					</section>
					<section className="secret-device">
						<h2 className="secret-label">{t('manage.on_device')}</h2>
						<p className="secret-detail">{t('manage.hint')}</p>
						<div className="secret-actions">
							<Button asChild variant="outline">
								<Link to="/storage">{t('storage.title')}</Link>
							</Button>
							<Button asChild variant="ghost">
								<Link to="/">{t('manage.create_another')}</Link>
							</Button>
						</div>
					</section>
				</>
			) : (
				<div className="secret-actions">
					<Button asChild>
						<Link to="/">{t('manage.not_found_cta')}</Link>
					</Button>
					<Button variant="outline" asChild>
						<Link to="/storage">{t('storage.title')}</Link>
					</Button>
				</div>
			)}
		</div>
	);
}
