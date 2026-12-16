<script>
	/** Potongan UI M02: daftar tarif. */
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	const groups = [
		{ key: 'kiloan', rows: [['Cuci Setrika Reguler', 7000, 'kg'], ['Cuci Lipat', 5500, 'kg'], ['Setrika Saja', 4500, 'kg']] },
		{ key: 'ekspres', rows: [['Kilat 3 Jam', 20000, 'kg'], ['Ekspres 6 Jam', 15000, 'kg']] },
		{ key: 'satuan', rows: [['Bed Cover Double', 40000, 'pcs'], ['Jas Dua Potong', 35000, 'pcs'], ['Karpet Tipis', 15000, 'm2']] }
	];
</script>

<div data-i18n-ignore class="rounded-[var(--radius-card)] border border-fg/20 bg-surface">
	{#each groups as g, gi (g.key)}
		<div class="label-mono flex items-center justify-between bg-surface-2 px-4 py-2 text-muted {gi === 0 ? 'rounded-t-[calc(var(--radius-card)-1px)]' : 'border-t border-fg/15'}">
			<span>{t(`group.${g.key}`)}</span>
			<span>{t('landing.sample.perUnit')}</span>
		</div>
		<ul>
			{#each g.rows as [name, price, unit] (name)}
				<li class="flex items-baseline gap-2 border-t border-line px-4 py-2.5 text-sm first:border-t-0">
					<span class="min-w-0 truncate">{name}</span>
					<span class="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-fg/30" aria-hidden="true"></span>
					<span class="num shrink-0 font-semibold">{formatRupiah(price)}<span class="text-xs font-normal text-muted">/{t(`unit.${unit}`)}</span></span>
				</li>
			{/each}
		</ul>
	{/each}
</div>
