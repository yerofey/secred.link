import { Archive, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

export function NotFound() {
	const { t } = useI18n();

	return (
		<section className="mx-auto grid w-full max-w-5xl justify-items-start gap-4 rounded-xl border bg-surface p-6 sm:p-10">
			<span className="font-mono text-sm font-semibold tracking-wider text-primary">
				404
			</span>
			<h1 className="page-title">{t('not_found_page.title')}</h1>
			<p className="page-subtitle max-w-xl">
				{t('not_found_page.description')}
			</p>
			<div className="mt-2 flex flex-wrap gap-2">
				<Button asChild>
					<Link to="/">
						<Plus aria-hidden />
						{t('not_found_page.cta')}
					</Link>
				</Button>
				<Button asChild variant="outline">
					<Link to="/storage">
						<Archive aria-hidden />
						{t('storage.title')}
					</Link>
				</Button>
			</div>
		</section>
	);
}
