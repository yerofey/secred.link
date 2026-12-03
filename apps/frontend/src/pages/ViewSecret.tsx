import {
	decryptAttachmentBytes,
	decryptSecretPayload,
	type GetSecretResponse,
	getAccessKeyHashes,
	getManageKeyHash,
	isLegacyAccessKey,
	type LocalSecret,
	type ParsedSecretPayload,
	parseDecryptedPayload,
} from '@secred/shared';
import { Flame, LockKeyhole, MailOpen, Trash2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MarkdownContent } from '@/components/MarkdownContent';
import { PasswordInput } from '@/components/PasswordInput';
import { SecretAttachmentCard } from '@/components/SecretAttachmentCard';
import { Button } from '@/components/ui/button';
import { ApiRequestError, api } from '@/lib/api';
import { isPreviewableImageMime } from '@/lib/attachmentPreview';
import { useI18n } from '@/lib/i18n';
import {
	getSecretStorageKey,
	readLocalSecret,
	saveLocalSecret,
	secretStorage,
} from '@/lib/storage';
import { formatDateTime } from '@/lib/time';
import './secret-pages.css';

export function ViewSecret() {
	const accessKey = useLocation().hash.slice(1);
	return <SecretReader key={accessKey} accessKey={accessKey} />;
}

function SecretReader({ accessKey }: { accessKey: string }) {
	const { locale, t } = useI18n();
	const keyData = useMemo(
		() => (isLegacyAccessKey(accessKey) ? getAccessKeyHashes(accessKey) : null),
		[accessKey],
	);
	const [item, setItem] = useState<GetSecretResponse['data'] | null>(null);
	const [localItem, setLocalItem] = useState<LocalSecret | null>(null);
	const [password, setPassword] = useState('');
	const [parsed, setParsed] = useState<ParsedSecretPayload | null>(null);
	const [passwordStatus, setPasswordStatus] = useState<
		'idle' | 'valid' | 'invalid'
	>('idle');
	const [deletedFrom, setDeletedFrom] = useState<'device' | 'cloud' | null>(
		null,
	);
	const [openState, setOpenState] = useState<
		'closed' | 'loading' | 'opened' | 'missing' | 'failed'
	>('closed');
	const [deleteError, setDeleteError] = useState(false);
	const [isDecrypting, setIsDecrypting] = useState(false);
	const [isDownloading, setIsDownloading] = useState(false);
	const [attachmentBurnToken, setAttachmentBurnToken] = useState<
		string | undefined
	>();
	const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState<
		string | null
	>(null);
	const [attachmentPreviewState, setAttachmentPreviewState] = useState<
		'idle' | 'loading' | 'ready' | 'error'
	>('idle');
	const attachmentBytesRef = useRef<Uint8Array | null>(null);
	const attachmentFetchRef = useRef<Promise<Uint8Array> | null>(null);
	const previewUrlForUnmountRef = useRef<string | null>(null);
	previewUrlForUnmountRef.current = attachmentPreviewUrl;

	const openSecret = async () => {
		if (!keyData || openState === 'loading') return;
		setOpenState('loading');
		const local = readLocalSecret(keyData.sid);
		setLocalItem(local);
		try {
			const response = await api.getSecret(keyData.accessKeyHash2);
			setItem(response.data);
			setAttachmentBurnToken(response.attachmentBurnToken);
			setOpenState('opened');
			if (!local) {
				saveLocalSecret(
					{
						sid: keyData.sid,
						keys: { accessKey },
						isOwner: false,
						hasPassword: response.data.isProtected,
						isBurnable: response.data.isBurnable,
						timestamp: Date.now(),
						v: accessKey.slice(0, 1),
					},
					30 * 24 * 60 * 60,
				);
			}
		} catch (error) {
			if (error instanceof ApiRequestError && error.status === 404) {
				setOpenState('missing');
				secretStorage().removeItem(getSecretStorageKey(keyData.sid));
			} else {
				setOpenState('failed');
			}
		}
	};

	useEffect(() => {
		return () => {
			const u = previewUrlForUnmountRef.current;
			if (u) {
				URL.revokeObjectURL(u);
			}
		};
	}, []);

	const fetchDecryptedAttachment =
		useCallback(async (): Promise<Uint8Array> => {
			if (!keyData || !parsed?.attachment || !item) {
				throw new Error('missing');
			}
			if (attachmentBytesRef.current) {
				return attachmentBytesRef.current;
			}
			if (attachmentFetchRef.current) {
				return attachmentFetchRef.current;
			}
			const p = (async () => {
				try {
					const att = parsed.attachment;
					if (!att) {
						setAttachmentPreviewState('error');
						throw new Error('missing');
					}
					setAttachmentPreviewState('loading');
					const buf = await api.getSecretAttachment(
						keyData.accessKeyHash2,
						attachmentBurnToken,
					);
					const decrypted = await decryptAttachmentBytes(
						new Uint8Array(buf),
						item.isProtected ? password : '',
						accessKey,
					);
					setAttachmentBurnToken(undefined);
					const copy = new Uint8Array(decrypted.byteLength);
					copy.set(decrypted);
					attachmentBytesRef.current = copy;
					if (isPreviewableImageMime(att.mime)) {
						setAttachmentPreviewUrl((prev) => {
							if (prev) {
								URL.revokeObjectURL(prev);
							}
							return URL.createObjectURL(
								new Blob([new Uint8Array(copy)], { type: att.mime }),
							);
						});
					}
					setAttachmentPreviewState('ready');
					return copy;
				} catch {
					setAttachmentPreviewState('error');
					throw new Error('attachment_fetch_failed');
				} finally {
					attachmentFetchRef.current = null;
				}
			})();
			attachmentFetchRef.current = p;
			return p;
		}, [keyData, parsed, item, attachmentBurnToken, password, accessKey]);

	useEffect(() => {
		if (!parsed?.attachment || !item || !keyData) {
			return;
		}
		if (item.isBurnable) {
			return;
		}
		if (!isPreviewableImageMime(parsed.attachment.mime)) {
			return;
		}
		void fetchDecryptedAttachment().catch(() => {
			/* state set in fetch */
		});
	}, [
		parsed?.attachment?.mime,
		parsed?.attachment?.name,
		parsed?.attachment?.size,
		item,
		keyData,
		fetchDecryptedAttachment,
	]);

	const runUnlock = useCallback(
		async (inputPassword: string) => {
			if (!item) {
				return;
			}
			setIsDecrypting(true);
			try {
				const result = await decryptSecretPayload({
					contentHex: item.content,
					testHex: item.test,
					password: inputPassword,
					accessKey,
				});
				if (!result.ok) {
					setPasswordStatus('invalid');
					setParsed(null);
					return;
				}
				setPasswordStatus('valid');
				setParsed(parseDecryptedPayload(result.content));
			} catch {
				setPasswordStatus('invalid');
				setParsed(null);
			} finally {
				setIsDecrypting(false);
			}
		},
		[item, accessKey],
	);

	useEffect(() => {
		if (item && !item.isProtected) {
			void runUnlock('');
		}
	}, [item, runUnlock]);

	useEffect(() => {
		if (!keyData || !parsed?.attachment) {
			return;
		}
		const current = readLocalSecret(keyData.sid);
		if (!current || current.attachmentCount === 1) {
			return;
		}
		saveLocalSecret({ ...current, attachmentCount: 1 }, 30 * 24 * 60 * 60);
		setLocalItem({ ...current, attachmentCount: 1 });
	}, [keyData, parsed]);

	const downloadAttachment = async () => {
		if (!parsed?.attachment || !item) {
			return;
		}
		setIsDownloading(true);
		try {
			const bytes = await fetchDecryptedAttachment();
			const blob = new Blob([new Uint8Array(bytes)], {
				type: parsed.attachment.mime,
			});
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			anchor.href = url;
			anchor.download = parsed.attachment.name;
			anchor.click();
			URL.revokeObjectURL(url);
		} catch {
			/* surfaced via attachmentPreviewState */
		} finally {
			setIsDownloading(false);
		}
	};

	const deleteFromDevice = () => {
		if (keyData) {
			secretStorage().removeItem(getSecretStorageKey(keyData.sid));
		}
		setDeletedFrom('device');
	};

	const deleteFromCloud = async () => {
		if (!keyData || !localItem?.keys.manageKey) {
			return;
		}
		if (!window.confirm(t('view.burn_confirm'))) {
			return;
		}
		try {
			setDeleteError(false);
			await api.deleteSecret(
				keyData.accessKeyHash2,
				getManageKeyHash(localItem.keys.manageKey),
			);
			deleteFromDevice();
			setDeletedFrom('cloud');
		} catch {
			setDeleteError(true);
		}
	};

	if (!keyData || openState === 'missing' || deletedFrom) {
		return (
			<div className="secret-route">
				<header className="secret-heading">
					<h1 className="page-title">
						{t(
							deletedFrom === 'cloud'
								? 'view.cloud_deleted_title'
								: deletedFrom === 'device'
									? 'view.deleted_title'
									: 'view.not_found_title',
						)}
					</h1>
					<p>
						{t(
							deletedFrom === 'cloud'
								? 'view.cloud_deleted_hint'
								: deletedFrom === 'device'
									? 'view.deleted_subtitle'
									: 'view.not_found_subtitle',
						)}
					</p>
				</header>
				<div>
					<Button asChild>
						<Link to="/">{t('view.not_found_cta')}</Link>
					</Button>
				</div>
			</div>
		);
	}

	if (!item) {
		return (
			<div className="secret-route">
				<header className="secret-heading">
					<h1 className="page-title">{t('view.received_title')}</h1>
				</header>
				<section className="secret-panel" aria-labelledby="open-heading">
					<h2 className="secret-label" id="open-heading">
						<MailOpen aria-hidden />
						{t('view.before_open')}
					</h2>
					<p className="secret-detail">{t('view.open_hint')}</p>
					<div>
						<Button
							type="button"
							disabled={openState === 'loading'}
							onClick={() => void openSecret()}
						>
							{t(openState === 'loading' ? 'common.loading' : 'view.open')}
						</Button>
					</div>
					{openState === 'failed' && (
						<p className="secret-error" role="alert">
							{t('view.load_failed')}
						</p>
					)}
				</section>
			</div>
		);
	}

	return (
		<div className="secret-route">
			<header className="secret-heading">
				<h1 className="page-title">{t('common.secret')}</h1>
				<p>
					{t('view.created_at')}{' '}
					<time dateTime={item.creationDate}>
						{formatDateTime(item.creationDate, locale)}
					</time>
				</p>
			</header>
			{item.isBurnable && (
				<p className="secret-burn" role="status">
					<Flame aria-hidden />
					{t('view.burned')}
				</p>
			)}
			{parsed ? (
				<>
					{parsed.text.trim() && (
						<section
							className="secret-panel secret-message"
							aria-label={t('common.secret')}
						>
							<MarkdownContent>{parsed.text}</MarkdownContent>
						</section>
					)}
					{parsed.attachment && (
						<SecretAttachmentCard
							name={parsed.attachment.name}
							mime={parsed.attachment.mime}
							size={parsed.attachment.size}
							previewUrl={attachmentPreviewUrl}
							previewLoading={attachmentPreviewState === 'loading'}
							previewError={attachmentPreviewState === 'error'}
							isImage={isPreviewableImageMime(parsed.attachment.mime)}
							burnableImagePending={
								item.isBurnable &&
								!attachmentPreviewUrl &&
								attachmentPreviewState === 'idle'
							}
							onDownload={() => void downloadAttachment()}
							disabled={isDownloading}
							downloading={isDownloading}
						/>
					)}
				</>
			) : item.isProtected ? (
				<form
					className="secret-panel"
					onSubmit={(event) => {
						event.preventDefault();
						if (!isDecrypting) void runUnlock(password);
					}}
				>
					<label htmlFor="unlock-secret" className="secret-label">
						<LockKeyhole aria-hidden />
						{t('view.passphrase')}
					</label>
					<div className="secret-input-row">
						<PasswordInput
							id="unlock-secret"
							autoComplete="current-password"
							required
							disabled={isDecrypting}
							value={password}
							aria-invalid={passwordStatus === 'invalid'}
							aria-describedby={
								passwordStatus === 'invalid' ? 'unlock-error' : undefined
							}
							onChange={(event) => {
								setPassword(event.target.value);
								setPasswordStatus('idle');
							}}
						/>
						<Button type="submit" disabled={isDecrypting}>
							{t(isDecrypting ? 'common.loading' : 'view.unlock')}
						</Button>
					</div>
					{passwordStatus === 'invalid' && (
						<p className="secret-error" id="unlock-error" role="alert">
							{t('view.unlock_error')}
						</p>
					)}
				</form>
			) : (
				<p className="secret-panel" role="status">
					{t(
						passwordStatus === 'invalid'
							? 'view.decrypt_error'
							: 'common.loading',
					)}
				</p>
			)}
			<footer className="secret-device">
				<div className="secret-actions">
					<Button type="button" variant="outline" onClick={deleteFromDevice}>
						<XCircle aria-hidden />
						{t('view.delete')}
					</Button>
					{localItem?.keys.manageKey && (
						<Button
							type="button"
							variant="ghost"
							onClick={() => void deleteFromCloud()}
						>
							<Trash2 aria-hidden />
							{t('view.burn')}
						</Button>
					)}
				</div>
				{deleteError && (
					<p className="secret-error" role="alert">
						{t('view.delete_error')}
					</p>
				)}
			</footer>
		</div>
	);
}
