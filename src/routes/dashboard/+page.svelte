<script>
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Badge from '$lib/components/Badge.svelte';
	import DailyBars from '$lib/charts/DailyBars.svelte';
	import BusyHours from '$lib/charts/BusyHours.svelte';
	import { weeklyReport } from '$lib/data/laundry.js';
	import { formatRupiah, formatRupiahShort, formatPercent, formatDayLong, formatDayMonth, formatDate, formatWeekdayShort, formatTime, formatNumber } from '$lib/utils/format.js';
	import { STATUS_TONE } from '$lib/config/status.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	const r = weeklyReport();
	const up = r.delta >= 0;
	const weekStart = r.week[0].date;
	const weekEnd = r.week[6].date;

	// Penanda grafik: puncak, penurunan, catatan hari Minggu terakhir.
	const sunIdx = r.daily.map((d, i) => (d.weekday === 0 ? i : -1)).filter((i) => i >= 0).at(-1) ?? 0;
	const markers = [
		{ index: r.peakIdx, n: 1 },
		{ index: r.lowIdx, n: 2 },
		{ index: sunIdx, n: 3 }
	];
	const sundays = r.daily.filter((d) => d.weekday === 0);
	const sundayAvg = sundays.reduce((s, d) => s + d.income, 0) / sundays.length;

	const chartData = $derived(
		r.daily.map((d) => ({
			day: String(new Date(d.date).getUTCDate()),
			weekday: d.weekday,
			income: d.income,
			expense: d.expense
		}))
	);
	const pct = $derived(formatPercent(Math.abs(r.delta), i18n.intl));
	const money = (/** @type {number} */ v) => formatRupiah(v);
	const vars = $derived({
		from: formatDayMonth(weekStart, i18n.intl),
		to: formatDayMonth(weekEnd, i18n.intl),
		income: money(r.income),
		prev: money(r.prevIncome),
		pct,
		expense: money(r.expense),
		profit: money(r.profit),
		peakDay: formatDayLong(r.daily[r.peakIdx].date, i18n.intl),
		peakAmount: money(r.daily[r.peakIdx].income),
		lowDay: formatDayLong(r.daily[r.lowIdx].date, i18n.intl),
		lowAmount: money(r.daily[r.lowIdx].income),
		lowCost: money(r.daily[r.noteIdx >= 0 ? r.noteIdx : r.lowIdx].expense),
		sunday: formatDayLong(r.daily[sunIdx].date, i18n.intl),
		sundayAmount: money(r.daily[sunIdx].income),
		sundayAvg: money(Math.round(sundayAvg / 5000) * 5000),
		nota: formatNumber(r.nota, i18n.intl),
		kg: formatNumber(Math.round(r.kg), i18n.intl),
		late: r.late.length,
		waiting: r.waiting.length
	});

	const watch = $derived(
		[...r.late.map((o) => ({ ...o, why: 'late' })), ...r.waiting.map((o) => ({ ...o, why: 'waiting' }))]
			.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
			.slice(0, 6)
	);
</script>

<svelte:head><title>{t('nav.dashboard')} · {t('brand.name')}</title></svelte:head>

<article class="mx-auto max-w-5xl">
	<header class="border-b border-fg pb-8">
		<p class="label-mono flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-muted">
			<span class="text-primary">{t('dash.eyebrow')}</span>
			<span>{t('dash.period', vars)}</span>
		</p>
		<h1 class="font-display mt-5 text-[2.6rem] leading-[0.98] font-extrabold tracking-tight text-balance sm:text-6xl">
			{up ? t('dash.headline.up', vars) : t('dash.headline.down', vars)}
		</h1>
		<p class="label-mono mt-5 text-muted">{t('dash.byline')}</p>
	</header>

	<!-- Ringkasan tertulis -->
	<section class="grid grid-cols-1 gap-x-12 gap-y-6 py-10 lg:grid-cols-12" aria-label={t('dash.summary')}>
		<p class="font-display text-[1.65rem] leading-snug font-semibold text-balance lg:col-span-7">
			{up ? t('dash.lead.up', vars) : t('dash.lead.down', vars)}
		</p>
		<div class="grid grid-cols-1 gap-4 text-[15px] leading-relaxed text-muted lg:col-span-5">
			<p>{t('dash.p2', vars)}</p>
			<p>{t('dash.p3', vars)}</p>
		</div>
	</section>

	<!-- Gbr. 1: grafik beranotasi -->
	<figure class="border-t border-fg pt-5">
		<figcaption class="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
			<span class="font-display text-xl font-bold"><span class="label-mono mr-3 text-primary">{t('dash.fig1.label')}</span>{t('dash.fig1.title')}</span>
			<span class="label-mono text-muted">{t('dash.fig1.legend')}</span>
		</figcaption>
		<div class="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12">
			<div class="min-w-0 lg:col-span-8">
				<DailyBars
					data={chartData}
					{markers}
					height={320}
					format={(v) => (v === 0 ? '0' : formatRupiahShort(v, i18n.intl).replace('Rp ', ''))}
					formatFull={formatRupiah}
					incomeLabel={t('chart.income')}
					expenseLabel={t('chart.expense')}
					ariaLabel={t('dash.fig1.aria')}
				/>
			</div>
			<ol class="grid grid-cols-1 content-start gap-5 lg:col-span-4">
				{#each [1, 2, 3] as n (n)}
					<li class="grid grid-cols-[1.75rem_1fr] gap-3 text-[13px] leading-relaxed">
						<span class="mt-0.5 grid size-6 place-items-center rounded-full bg-ink text-[11px] font-bold text-ink-fg">{n}</span>
						<div>
							<p class="label-mono text-fg">{t(`dash.notes.${n}.title`)}</p>
							<p class="mt-1 text-muted">{t(`dash.notes.${n}.text`, vars)}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</figure>

	<!-- Jam sibuk -->
	<section class="mt-14 grid grid-cols-1 gap-x-12 gap-y-6 border-t border-fg pt-5 lg:grid-cols-12">
		<div class="lg:col-span-4">
			<p class="label-mono text-primary">{t('dash.fig2.label')}</p>
			<h2 class="font-display mt-2 text-2xl leading-tight font-bold text-balance">{t('dash.fig2.title')}</h2>
			<p class="mt-3 text-[15px] leading-relaxed text-muted">{t('dash.fig2.text')}</p>
		</div>
		<div class="min-w-0 lg:col-span-8"><BusyHours /></div>
	</section>

	<!-- Tabel ringkas -->
	<section class="mt-14 border-t border-fg pt-5">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<p class="label-mono text-primary">{t('dash.watch.label')}</p>
				<h2 class="font-display mt-2 text-2xl leading-tight font-bold">{t('dash.watch.title')}</h2>
			</div>
			<a href={link('/dashboard/pesanan')} class="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
				{t('dash.watch.all')}<ArrowRight class="size-4" aria-hidden="true" />
			</a>
		</div>
		<div class="relative mt-5 overflow-x-auto rounded-[var(--radius-card)] border border-fg/20">
			<table class="w-full min-w-[34rem] border-collapse text-sm">
				<thead>
					<tr class="label-mono bg-surface-2 text-left text-muted">
						<th scope="col" class="px-4 py-3 font-semibold">{t('orders.col.id')}</th>
						<th scope="col" class="px-4 py-3 font-semibold">{t('orders.col.customer')}</th>
						<th scope="col" class="px-4 py-3 font-semibold">{t('orders.col.status')}</th>
						<th scope="col" class="px-4 py-3 font-semibold">{t('orders.col.due')}</th>
						<th scope="col" class="px-4 py-3 font-semibold">{t('dash.watch.reason')}</th>
					</tr>
				</thead>
				<tbody>
					{#each watch as o (o.id)}
						<tr class="border-t border-line">
							<td class="label-mono px-4 py-3 whitespace-nowrap text-fg">{o.id}</td>
							<td class="px-4 py-3 font-medium">{o.customer}</td>
							<td class="px-4 py-3"><Badge tone={STATUS_TONE[o.status]} dot>{t(`status.${o.status}`)}</Badge></td>
							<td class="num px-4 py-3 whitespace-nowrap text-muted">{formatWeekdayShort(o.dueAt, i18n.intl)}, {formatDate(o.dueAt, 'medium', i18n.intl)} {formatTime(o.dueAt, i18n.intl)}</td>
							<td class="px-4 py-3"><Badge tone={o.why === 'late' ? 'danger' : 'warning'}>{t(`dash.watch.${o.why}`)}</Badge></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</article>
