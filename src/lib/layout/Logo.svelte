<script>
	/** Logo Bilasku: matahari setengah lingkaran di atas ombak, dalam kotak koral. */
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	/** @type {{ href?: string, compact?: boolean, class?: string }} */
	let { href = link('/'), compact = false, class: klass = '' } = $props();
</script>

<a {href} class="flex min-w-0 items-center gap-2.5 text-fg {klass}">
	<span class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-500 text-primary-950">
		<svg viewBox="0 0 32 32" class="size-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
			<path d="M9 17a7 7 0 0 1 14 0" />
			<path d="M16 6.5v2M8.2 9.7l1.4 1.4M23.8 9.7l-1.4 1.4" />
			<path d="M5 21c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.3-2 4.5-2 2.3 2 4.5 2 2.3-2 4.5-2" />
			<path d="M5 26c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.3-2 4.5-2 2.3 2 4.5 2 2.3-2 4.5-2" opacity="0.55" />
		</svg>
	</span>
	<span class="font-display truncate text-[1.45rem] leading-none font-extrabold tracking-tight {compact ? 'sr-only' : ''}">{t('brand.name')}</span>
</a>
