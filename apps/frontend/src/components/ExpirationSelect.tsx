import { EXPIRATION_PRESETS } from '@secred/shared';
import { ChevronDown, Clock3 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function ExpirationSelect({
	value,
	disabled,
	onChange,
}: {
	value: number;
	disabled?: boolean;
	onChange: (value: number) => void;
}) {
	const { t, timeUnit } = useI18n();
	return (
		<div className="compose-setting">
			<label htmlFor="secret-expiration">{t('home.form.expires')}</label>
			<div className="compose-select">
				<Clock3 size={16} aria-hidden />
				<select
					id="secret-expiration"
					value={value}
					disabled={disabled}
					onChange={(event) => onChange(Number(event.currentTarget.value))}
				>
					{EXPIRATION_PRESETS.map((option) => (
						<option key={option.value} value={option.value}>
							{option.count} {timeUnit(option.unit, option.count)}
						</option>
					))}
				</select>
				<ChevronDown size={16} aria-hidden />
			</div>
		</div>
	);
}
