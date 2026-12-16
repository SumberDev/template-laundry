<script>
	/**
	 * Topbar tipis: tombol sidebar, judul halaman besar, pencarian menu, bahasa, tema.
	 * data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA).
	 */
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Menu from '@lucide/svelte/icons/menu';
	import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import Search from '@lucide/svelte/icons/search';
	import ThemeToggle from './ThemeToggle.svelte';
	import LangToggle from './LangToggle.svelte';
	import { NAV } from '$lib/config/nav.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link, stripBase } from '$lib/utils/paths.js';

	const current = $derived(stripBase(page.url.pathname));
	const title = $derived.by(() => {
		const hit = NAV.filter((i) => current === i.href || current.startsWith(`${i.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
		return hit ? t(hit.label) : t('brand.name');
	});

	let q = $state('');
	let focused = $state(false);
	const results = $derived.by(() => {
		const needle = q.trim().toLowerCase();
		if (!needle) return [];
		return NAV.filter((i) => t(i.label).toLowerCase().includes(needle) || i.code.toLowerCase() === needle);
	});

	/** @param {string} href */
	function go(href) {
		q = '';
		focused = false;
		goto(link(href));
	}
</script>

<header class="sticky top-0 z-20 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2 border-b border-fg/15 bg-page px-3 py-2 sm:flex-nowrap sm:px-5 lg:px-6">
	<button
		type="button"
		data-testid="sidebar-toggle"
		class="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-fg"
		aria-controls="app-sidebar"
		aria-expanded={ui.desktop ? !ui.collapsed : ui.mobileOpen}
		aria-label={t('a11y.toggleSidebar')}
		onclick={() => ui.toggleSidebar()}
	>
		<Menu class="size-5 lg:hidden" aria-hidden="true" />
		<PanelLeftClose class="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
		<PanelLeftOpen class="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
	</button>

	<p class="font-display min-w-0 flex-1 truncate text-2xl leading-none font-extrabold tracking-tight text-fg sm:text-3xl">{title}</p>

	<div class="flex shrink-0 items-center gap-0.5 sm:order-last">
		<LangToggle />
		<ThemeToggle />
	</div>

	<div
		class="relative order-last w-full sm:order-none sm:w-64"
		role="search"
		onfocusin={() => (focused = true)}
		onfocusout={(e) => {
			if (!e.currentTarget.contains(/** @type {Node | null} */ (e.relatedTarget))) focused = false;
		}}
	>
		<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
		<input
			type="search"
			bind:value={q}
			placeholder={t('navbar.search')}
			aria-label={t('navbar.search')}
			autocomplete="off"
			class="h-10 w-full min-w-0 rounded-xl border border-line bg-surface pr-3 pl-9 text-sm text-fg placeholder:text-muted outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
			onkeydown={(e) => {
				if (e.key === 'Enter' && results[0]) go(results[0].href);
				if (e.key === 'Escape') {
					q = '';
					e.stopPropagation();
				}
			}}
		/>
		{#if focused && q.trim()}
			<ul class="absolute inset-x-0 top-full z-30 mt-1 grid grid-cols-1 gap-0.5 rounded-xl border border-line bg-surface p-1 shadow-lg">
				{#each results as r (r.href)}
					<li>
						<a href={link(r.href)} class="flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 text-sm text-fg hover:bg-surface-2" onclick={() => go(r.href)}>
							<span class="truncate">{t(r.label)}</span>
							{#if r.code}<span class="label-mono text-muted">{r.code}</span>{/if}
						</a>
					</li>
				{:else}
					<li class="px-3 py-2 text-sm text-muted">{t('navbar.noResult')}</li>
				{/each}
			</ul>
		{/if}
	</div>
</header>
