import { Download, FileImage, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

function formatBytes(n: number): string {
	if (n < 1024) {
		return `${n} B`;
	}
	const kb = n / 1024;
	if (kb < 1024) {
		return kb < 10 ? `${kb.toFixed(1)} KB` : `${Math.round(kb)} KB`;
	}
	const mb = kb / 1024;
	return mb < 10 ? `${mb.toFixed(1)} MB` : `${Math.round(mb)} MB`;
}

function formatMimeLabel(mime: string): string {
	const parts = mime.split('/');
	if (parts.length !== 2) {
		return mime;
	}
	return parts[1].replace('+xml', '').toUpperCase();
}

export type SecretAttachmentCardProps = {
	name: string;
	mime: string;
	size: number;
	previewUrl: string | null;
	previewLoading: boolean;
	previewError: boolean;
	isImage: boolean;
	/** Burn-after-read image before the single allowed fetch */
	burnableImagePending: boolean;
	onDownload: () => void;
	disabled: boolean;
	downloading: boolean;
};

export function SecretAttachmentCard({
	name,
	mime,
	size,
	previewUrl,
	previewLoading,
	previewError,
	isImage,
	burnableImagePending,
	onDownload,
	disabled,
	downloading,
}: SecretAttachmentCardProps) {
	const { t } = useI18n();
	const FileIcon = isImage ? FileImage : FileText;
	return (
		<section className="secret-panel" aria-label={t('view.attachment')}>
			<div className="secret-file">
				<div className="secret-file-info">
					<span className="secret-file-icon">
						<FileIcon aria-hidden />
					</span>
					<div className="min-w-0">
						<p className="secret-filename">{name}</p>
						<p className="secret-detail">
							{formatMimeLabel(mime)} · {formatBytes(size)}
						</p>
					</div>
				</div>
				<Button
					type="button"
					variant="outline"
					onClick={onDownload}
					disabled={disabled}
					aria-label={t('view.download_attachment')}
				>
					<Download aria-hidden />
					{t(downloading ? 'common.loading' : 'view.download')}
				</Button>
			</div>
			{previewError && (
				<p role="alert" className="secret-error">
					{t('view.attachment_error')}
				</p>
			)}
			{isImage &&
				(previewUrl ? (
					<img
						className="secret-preview"
						src={previewUrl}
						alt={name}
						decoding="async"
					/>
				) : previewLoading ? (
					<p role="status" className="secret-detail">
						{t('view.preview_loading')}…
					</p>
				) : (
					burnableImagePending && (
						<p className="secret-detail">
							{t('view.image_preview_after_download')}
						</p>
					)
				))}
		</section>
	);
}
