<script>
	/** Potongan UI M05: kas tujuh hari dengan penanda. */
	import DailyBars from '$lib/charts/DailyBars.svelte';
	import { t, i18n } from '$lib/i18n/index.svelte.js';
	import { makeDaily } from '$lib/data/laundry.js';
	import { formatRupiah, formatRupiahShort, formatDate } from '$lib/utils/format.js';

	const week = makeDaily().slice(-7);
	const data = $derived(
		week.map((d) => ({
			day: new Intl.DateTimeFormat(i18n.intl, { weekday: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(d.date)),
			weekday: d.weekday,
			income: d.income,
			expense: d.expense
		}))
	);
	const total = week.reduce((s, d) => s + d.income - d.expense, 0);
</script>

<div class="rounded-[var(--radius-card)] border border-fg/20 bg-surface p-4 sm:p-5">
	<div class="flex flex-wrap items-end justify-between gap-2">
		<div>
			<p class="label-mono text-muted">{t('landing.sample.profitWeek')}</p>
			<p class="font-display num text-3xl leading-none font-extrabold">{formatRupiah(total)}</p>
		</div>
		<p class="label-mono text-muted">{formatDate(week[0].date, 'medium', i18n.intl)}</p>
	</div>
	<DailyBars
		class="mt-4"
		{data}
		height={230}
		markers={[{ index: 0, n: 1 }]}
		format={(v) => (v === 0 ? '0' : formatRupiahShort(v, i18n.intl).replace('Rp ', ''))}
		formatFull={formatRupiah}
		incomeLabel={t('chart.income')}
		expenseLabel={t('chart.expense')}
		ariaLabel={t('landing.sample.kasAria')}
	/>
	<p class="mt-3 flex items-start gap-2 border-t border-line pt-3 text-[13px] text-muted">
		<span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-ink-fg">1</span>
		{t('landing.sample.kasNote')}
	</p>
</div>
