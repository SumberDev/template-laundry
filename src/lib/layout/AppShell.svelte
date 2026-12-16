<script>
	/** Kerangka dashboard: sidebar + navbar + konten. Dipakai oleh src/routes/dashboard/+layout.svelte. */
	import { afterNavigate } from '$app/navigation';
	import Sidebar from './Sidebar.svelte';
	import Navbar from './Navbar.svelte';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ children?: import('svelte').Snippet }} */
	let { children } = $props();

	afterNavigate(() => ui.closeMobile());
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
	}}
/>

<a
	href="#main"
	class="sr-only z-[60] rounded-lg bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
	>{t('a11y.skipToContent')}</a
>

<div class="flex min-h-dvh">
	<Sidebar />
	<div class="flex min-w-0 flex-1 flex-col">
		<Navbar />
		<main id="main" class="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
			<div class="mx-auto w-full max-w-7xl">
				{@render children?.()}
			</div>
		</main>
	</div>
</div>
