import { MAX_PASSWORD_LENGTH } from '@secred/shared';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { useId, useState } from 'react';
import { ExpirationSelect } from '@/components/ExpirationSelect';
import { PasswordInput } from '@/components/PasswordInput';
import { useI18n } from '@/lib/i18n';
import { getPasswordStrength } from '@/lib/passwordStrength';
import { cn } from '@/lib/utils';

type SecretOptionsPanelProps = {
	password: string;
	onPasswordChange: (value: string) => void;
	lifetime: number;
	onLifetimeChange: (value: number) => void;
	isBurnable: boolean;
	onBurnableChange: (value: boolean) => void;
	summary: string;
};

export function SecretOptionsPanel({
	password,
	onPasswordChange,
	lifetime,
	onLifetimeChange,
	isBurnable,
	onBurnableChange,
	summary,
}: SecretOptionsPanelProps) {
	const { t } = useI18n();
	const [isOpen, setIsOpen] = useState(false);
	const bodyId = useId();
	const strength = getPasswordStrength(password);
	const strengthHint =
		strength === 'weak'
			? t('home.form.password_strength_weak')
			: strength === 'fair'
				? t('home.form.password_strength_fair')
				: strength === 'strong'
					? t('home.form.password_strength_strong')
					: null;

	return (
		<section className="compose-protection" data-open={isOpen}>
			<div className="compose-protection-heading">
				<ShieldCheck size={19} aria-hidden />
				<h2>{t('home.form.optional')}</h2>
			</div>
			<button
				type="button"
				className="compose-protection-toggle"
				aria-expanded={isOpen}
				aria-controls={bodyId}
				onClick={() => setIsOpen((open) => !open)}
			>
				<ShieldCheck size={19} aria-hidden />
				<span>
					{t('home.form.optional')}
					<small>{summary}</small>
				</span>
				<ChevronDown
					size={17}
					className={isOpen ? 'rotate-180' : ''}
					aria-hidden
				/>
			</button>
			<div id={bodyId} className="compose-controls">
				<ExpirationSelect value={lifetime} onChange={onLifetimeChange} />
				<div className="compose-setting">
					<label htmlFor="password">
						{t('home.form.password')}{' '}
						<span>{t('home.form.optional_field')}</span>
					</label>
					<PasswordInput
						id="password"
						placeholder={t('home.form.passphrase')}
						autoComplete="new-password"
						maxLength={MAX_PASSWORD_LENGTH}
						value={password}
						onChange={(event) => onPasswordChange(event.target.value)}
						aria-describedby={password ? 'password-strength-hint' : undefined}
					/>
					{strengthHint ? (
						<p
							id="password-strength-hint"
							className={cn(
								'text-xs leading-relaxed text-muted-foreground',
								strength === 'weak' && 'text-amber-700 dark:text-amber-400',
							)}
						>
							{strengthHint}
						</p>
					) : null}
				</div>
				<label className="compose-burn" htmlFor="burnable">
					<span>
						{t('home.form.burnable')}
						<small>{t('home.form.burn_hint')}</small>
					</span>
					<input
						id="burnable"
						type="checkbox"
						className="compose-switch"
						checked={isBurnable}
						onChange={(event) => onBurnableChange(event.currentTarget.checked)}
					/>
				</label>
			</div>
		</section>
	);
}
