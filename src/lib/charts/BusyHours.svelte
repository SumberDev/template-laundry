<script>
	/**
	 * Peta panas jam sibuk penerimaan nota: baris hari (Senin sampai Minggu), kolom jam.
	 * tone="coral" untuk latar terang/halaman, tone="ink" untuk di atas pita koral.
	 */
	import { t } from '$lib/i18n/index.svelte.js';
	import { BUSY_HOURS, makeBusy } from '$lib/data/laundry.js';

	/** @type {{ tone?: 'coral' | 'ink', class?: string }} */
	let { tone = 'coral', class: klass = '' } = $props();

	const grid = makeBusy();
	const peak = Math.max(...grid.flat());
	const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
	/** @param {number} v */
	const alpha = (v) => (0.1 + (v / peak) * 0.9).toFixed(2);
</script>

<div class="w-full {klass}" role="img" aria-label={t('busy.aria')}>
	<div class="grid items-center gap-[3px]" style="grid-template-columns: 2.4rem repeat({BUSY_HOURS.length}, minmax(0, 1fr));">
		<span></span>
		{#each BUSY_HOURS as h (h)}
			<span class="label-mono text-center text-[9px] {tone === 'ink' ? 'text-primary-950' : 'text-muted'}">{h % 2 === 1 ? '' : String(h).padStart(2, '0')}</span>
		{/each}
		{#each grid as row, d (d)}
			<span class="label-mono text-[10px] {tone === 'ink' ? 'text-primary-950' : 'text-muted'}">{t(`busy.days.${days[d]}`)}</span>
			{#each row as v, h (h)}
				<span
					class="h-6 rounded-[4px] sm:h-7 {tone === 'ink' ? 'bg-primary-950' : 'bg-primary-500'}"
					style="opacity: {alpha(v)}"
					title="{t(`busy.days.${days[d]}`)} {String(BUSY_HOURS[h]).padStart(2, '0')}.00: {v}"
				></span>
			{/each}
		{/each}
	</div>
</div>
