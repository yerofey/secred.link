import type { Locale } from '@secred/shared';
import { ChevronDown, Globe2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { localeDisplay, supportedLocales } from '@/lib/locale-display';
import { cn } from '@/lib/utils';

export function LocaleSelect({ className }: { className?: string }) {
	const { locale, setLocale, t } = useI18n();

	return (
		<label className={cn('locale-switch', className)}>
			<Globe2 aria-hidden />
			<select
				className="locale-select"
				aria-label={t('common.language')}
				value={locale}
				onChange={(event) => setLocale(event.target.value as Locale)}
			>
				{supportedLocales.map((optionLocale) => {
					const option = localeDisplay[optionLocale];
					return (
						<option key={optionLocale} value={optionLocale} lang={option.lang}>
							{t(option.labelKey)}
						</option>
					);
				})}
			</select>
			<ChevronDown aria-hidden className="locale-chevron" />
		</label>
	);
}
