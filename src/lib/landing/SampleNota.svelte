<script>
	/** Potongan UI M01: nota dengan jalur status. */
	import Badge from '$lib/components/Badge.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	const steps = ['received', 'washing', 'ironing', 'ready', 'pickedup'];
	const at = 2;
</script>

<div data-i18n-ignore class="relative rounded-[var(--radius-card)] border border-fg/20 bg-surface">
	<div class="flex items-center justify-between gap-3 border-b border-dashed border-fg/25 px-4 py-3">
		<span class="label-mono text-primary">LD-0412</span>
		<Badge tone="warning" dot>{t('status.ironing')}</Badge>
	</div>
	<div class="px-4 py-4">
		<p class="font-display text-xl leading-tight font-bold">Wulan Hidayat</p>
		<p class="mt-1 text-[13px] text-muted">Cuci Setrika Reguler, <span class="num">4,5</span> {t('unit.kg')}</p>
		<ol class="mt-5 grid grid-cols-5 gap-1" aria-label={t('landing.sample.stagesAria')}>
			{#each steps as s, i (s)}
				<li class="min-w-0">
					<span class="block h-1.5 rounded-full {i <= at ? 'bg-primary-500' : 'bg-line'}"></span>
					<span class="label-mono mt-2 block truncate text-[9px] {i === at ? 'font-bold text-fg' : 'text-muted'}">{t(`status.${s}`)}</span>
				</li>
			{/each}
		</ol>
		<p class="mt-4 rounded-lg bg-surface-2 px-3 py-2 text-[13px]">{t('landing.sample.noteNota')}</p>
	</div>
	<dl class="grid grid-cols-2 border-t border-dashed border-fg/25 text-sm">
		<div class="border-r border-dashed border-fg/25 px-4 py-3">
			<dt class="label-mono text-muted">{t('landing.sample.due')}</dt>
			<dd class="mt-1 font-semibold">{t('landing.sample.dueValue')}</dd>
		</div>
		<div class="px-4 py-3">
			<dt class="label-mono text-muted">{t('landing.sample.total')}</dt>
			<dd class="num mt-1 font-semibold">{formatRupiah(31500)}</dd>
		</div>
	</dl>
</div>
