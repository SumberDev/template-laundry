<script>
	/** Potongan UI M03: kartu member dengan saldo deposit. */
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	const history = [
		['LD-0409', '28 Nov', -52500],
		['LD-0388', '21 Nov', -38000],
		['TOP-0031', '15 Nov', 300000]
	];
</script>

<div data-i18n-ignore class="overflow-hidden rounded-[var(--radius-card)] border border-fg/20 bg-surface">
	<div class="flex items-start justify-between gap-3 bg-accent-400 px-4 py-3 text-accent-950">
		<div class="min-w-0">
			<p class="font-display truncate text-lg leading-tight font-bold">Rahmat Hidayat</p>
			<p class="label-mono mt-1 text-accent-950">PLG-014</p>
		</div>
		<span class="label-mono rounded-md bg-accent-950 px-2 py-1 text-accent-100">{t('segment.member')}</span>
	</div>
	<div class="px-4 pt-4">
		<p class="label-mono text-muted">{t('landing.sample.balance')}</p>
		<p class="font-display num mt-1 text-4xl leading-none font-extrabold">{formatRupiah(385000)}</p>
	</div>
	<ul class="mt-4 px-4 pb-2">
		{#each history as [id, date, amount] (id)}
			<li class="flex items-center justify-between gap-3 border-t border-line py-2.5 text-sm">
				<span class="label-mono text-muted">{id}</span>
				<span class="text-muted">{date}</span>
				<span class="num font-semibold {Number(amount) > 0 ? 'text-[var(--ok-fg)]' : ''}">{Number(amount) > 0 ? '+' : '-'}{formatRupiah(Math.abs(Number(amount)))}</span>
			</li>
		{/each}
	</ul>
</div>
