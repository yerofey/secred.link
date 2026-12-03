import { ArrowUpRight, Bookmark, Moon, PenLine, Sun } from 'lucide-react';
import { Suspense, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LocaleSelect } from '@/components/LocaleSelect';
import { RoutePageFallback } from '@/components/RoutePageFallback';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useTheme } from '@/hooks/use-theme';
import { syncDocumentMeta } from '@/lib/document-meta';
import { useI18n } from '@/lib/i18n';

export function Layout() {
	const { theme, setTheme } = useTheme();
	const { locale, t } = useI18n();
	const { pathname } = useLocation();
	const mainRef = useRef<HTMLElement>(null);
	const previousPath = useRef(pathname);

	useEffect(() => {
		syncDocumentMeta(document, pathname, locale, t);
		if (previousPath.current !== pathname) {
			previousPath.current = pathname;
			mainRef.current?.focus({ preventScroll: true });
			window.scrollTo(0, 0);
		}
	}, [locale, pathname, t]);

	return (
		<TooltipProvider delayDuration={350}>
			<div className="app-shell">
				{/* biome-ignore lint/a11y/useValidAnchor: Skip to main without replacing the secret key in the URL fragment. */}
				<a
					className="skip-link"
					href="#main-content"
					onClick={(event) => {
						event.preventDefault();
						mainRef.current?.focus();
						mainRef.current?.scrollIntoView({ block: 'start' });
					}}
				>
					{t('common.skip_to_content')}
				</a>
				<header className="app-header">
					<div className="app-width topbar">
						<Link to="/" className="wordmark">
							<img
								src="/img/icons/secred-note.svg"
								width="32"
								height="32"
								alt=""
							/>
							Secred
						</Link>
						<nav className="workspace-nav" aria-label={t('common.navigation')}>
							<NavLink to="/" end>
								<PenLine aria-hidden />
								{t('common.new_secret')}
							</NavLink>
							<NavLink to="/storage">
								<Bookmark aria-hidden />
								{t('common.saved_secrets')}
							</NavLink>
						</nav>
						<div className="app-preferences">
							<LocaleSelect />
							<button
								type="button"
								className="theme-switch"
								title={t('common.toggle_theme')}
								aria-label={t('common.toggle_theme')}
								aria-pressed={theme === 'dark'}
								onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
							>
								{theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
							</button>
						</div>
					</div>
				</header>
				<main
					id="main-content"
					ref={mainRef}
					tabIndex={-1}
					className="app-width workspace"
				>
					<Suspense fallback={<RoutePageFallback />}>
						<Outlet />
					</Suspense>
				</main>
				<footer className="app-width app-footer">
					<span>Secred</span>
					<a href="https://github.com/yerofey/secred.link">
						GitHub
						<ArrowUpRight aria-hidden />
					</a>
				</footer>
			</div>
		</TooltipProvider>
	);
}
