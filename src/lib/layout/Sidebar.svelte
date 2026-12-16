<script>
	/**
	 * Sidebar dashboard pola rail-ikon: rail ikon sempit (tooltip) + panel sub-menu yang melebar saat diperluas.
	 * Desktop: expanded = rail + panel, collapsed = rail saja. Mobile/tablet (< 1024px): drawer berisi panel.
	 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
	 */
	import { page } from '$app/state';
	import X from '@lucide/svelte/icons/x';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Logo from './Logo.svelte';
	import { NAV } from '$lib/config/nav.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link, stripBase } from '$lib/utils/paths.js';

	const current = $derived(stripBase(page.url.pathname));
	/** @param {string} href */
	const isActive = (href) => (href === '/dashboard' ? current === href : current === href || current.startsWith(`${href}/`));
</script>

{#if ui.mobileOpen && !ui.desktop}
	<button
		type="button"
		class="fixed inset-0 z-40 bg-ink/60 lg:hidden"
		aria-label={t('a11y.closeMenu')}
		onclick={() => ui.closeMobile()}
	></button>
{/if}

<aside
	id="app-sidebar"
	data-testid="sidebar"
	data-state={ui.sidebarState}
	inert={!ui.desktop && !ui.mobileOpen}
	aria-label={t('a11y.sidebar')}
	class="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] border-r border-fg/15 bg-surface transition-transform duration-200 ease-out
		{ui.mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
		lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-auto lg:max-w-none lg:translate-x-0 lg:shadow-none"
>
	<!-- Rail ikon (desktop) -->
	<div class="hidden w-16 shrink-0 flex-col items-center gap-1 border-r border-line bg-surface-2 py-3 lg:flex">
		<Logo href={link('/dashboard')} compact class="mb-3 [&>span:first-child]:size-10" />
		<nav class="flex flex-col items-center gap-1" aria-label={t('a11y.mainNav')}>
			{#each NAV as item (item.href)}
				{@const active = isActive(item.href)}
				<a
					href={link(item.href)}
					aria-label={t(item.label)}
					aria-current={active ? 'page' : undefined}
					class="group relative grid size-11 place-items-center rounded-xl transition
						{active ? 'bg-primary-500 text-primary-950' : 'text-muted hover:bg-surface hover:text-fg'}"
				>
					<item.icon class="size-5" aria-hidden="true" />
					<span
						role="tooltip"
						class="label-mono pointer-events-none absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 rounded-md bg-ink px-2.5 py-1.5 whitespace-nowrap text-ink-fg group-hover:block group-focus-visible:block"
						>{t(item.label)}</span
					>
				</a>
			{/each}
		</nav>
		<a
			href={link('/login')}
			aria-label={t('navbar.logout')}
			class="group relative mt-auto grid size-11 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-fg"
		>
			<LogOut class="size-5" aria-hidden="true" />
			<span
				role="tooltip"
				class="label-mono pointer-events-none absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 rounded-md bg-ink px-2.5 py-1.5 whitespace-nowrap text-ink-fg group-hover:block group-focus-visible:block"
				>{t('navbar.logout')}</span
			>
		</a>
	</div>

	<!-- Panel sub-menu: selalu tampil di drawer, melebar/menciut di desktop -->
	<div class="flex min-w-0 flex-1 flex-col lg:w-56 lg:flex-none lg:sidebar-collapsed:hidden">
		<div class="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-4">
			<Logo href={link('/dashboard')} class="lg:[&>span:first-child]:hidden" />
			<button
				type="button"
				class="grid size-11 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg lg:hidden"
				aria-label={t('a11y.closeMenu')}
				onclick={() => ui.closeMobile()}
			>
				<X class="size-5" aria-hidden="true" />
			</button>
		</div>
		<nav class="flex-1 overflow-y-auto px-3 py-4" aria-label={t('a11y.mainNav')}>
			<ul class="grid grid-cols-1 gap-1">
				{#each NAV as item (item.href)}
					{@const active = isActive(item.href)}
					<li>
						<a
							href={link(item.href)}
							aria-current={active ? 'page' : undefined}
							class="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition
								{active ? 'bg-primary-500 text-primary-950' : 'text-muted hover:bg-surface-2 hover:text-fg'}"
						>
							<item.icon class="size-[18px] shrink-0 lg:hidden" aria-hidden="true" />
							<span class="min-w-0 flex-1 truncate">{t(item.label)}</span>
							{#if item.code}
								<span class="label-mono {active ? 'text-primary-950' : 'text-muted'}">{item.code}</span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
			<a
				href={link('/login')}
				class="mt-3 flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg lg:hidden"
			>
				<LogOut class="size-[18px] shrink-0" aria-hidden="true" />
				<span class="min-w-0 flex-1 truncate">{t('navbar.logout')}</span>
			</a>
		</nav>
	</div>
</aside>
