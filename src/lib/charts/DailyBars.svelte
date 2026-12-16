<script>
	/**
	 * Grafik batang harian (pemasukan) dengan garis pengeluaran dan penanda bernomor.
	 * Lebar mengikuti wadah (teks tetap berukuran asli di ponsel). Di layar sempit hanya 14 hari terakhir.
	 * markers: [{ index (indeks di data penuh), n }]. Penjelasan penanda ditulis di luar grafik (daftar bernomor).
	 */
	/** @type {{ data: { day: string, weekday: number, income: number, expense: number }[], markers?: { index: number, n: number }[], format?: (v: number) => string, formatFull?: (v: number) => string, incomeLabel?: string, expenseLabel?: string, ariaLabel: string, height?: number, showExpense?: boolean, class?: string }} */
	let {
		data,
		markers = [],
		format = (v) => String(v),
		formatFull = (v) => String(v),
		incomeLabel = '',
		expenseLabel = '',
		ariaLabel,
		height = 300,
		showExpense = true,
		class: klass = ''
	} = $props();

	let w = $state(720);
	const narrow = $derived(w < 520);
	const start = $derived(narrow ? Math.max(0, data.length - 14) : 0);
	const rows = $derived(data.slice(start));
	const pad = { t: 30, r: 8, b: 30, l: 46 };
	const innerW = $derived(Math.max(10, w - pad.l - pad.r));
	const innerH = $derived(height - pad.t - pad.b);
	const max = $derived.by(() => {
		const m = Math.max(1, ...rows.map((d) => Math.max(d.income, showExpense ? d.expense : 0)));
		const step = m > 3e6 ? 1e6 : 5e5;
		return Math.ceil((m * 1.08) / step) * step;
	});
	const ticks = $derived.by(() => {
		const step = max > 3e6 ? 1e6 : 5e5;
		const out = [];
		for (let v = 0; v <= max + 1; v += step) out.push(v);
		return out;
	});
	const slot = $derived(innerW / Math.max(1, rows.length));
	const bw = $derived(Math.max(6, Math.min(34, slot * 0.66)));
	/** @param {number} v */
	const y = (v) => pad.t + innerH * (1 - v / max);
	/** @param {number} i */
	const cx = (i) => pad.l + slot * i + slot / 2;
	const line = $derived(showExpense ? rows.map((d, i) => `${i ? 'L' : 'M'}${cx(i).toFixed(1)} ${y(d.expense).toFixed(1)}`).join(' ') : '');
	const shown = $derived(markers.filter((m) => m.index >= start).map((m) => ({ ...m, i: m.index - start })));
	let hover = $state(/** @type {number | null} */ (null));
</script>

<div bind:clientWidth={w} class="relative w-full {klass}">
	<svg width={w} {height} viewBox="0 0 {w} {height}" class="block select-none" role="img" aria-label={ariaLabel}>
		{#each ticks as v (v)}
			<line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--line)" stroke-dasharray={v === 0 ? '' : '2 5'} />
			<text x={pad.l - 8} y={y(v)} dy="0.34em" text-anchor="end" class="fill-muted text-[10.5px]">{format(v)}</text>
		{/each}
		{#each rows as d, i (d.day)}
			{@const top = y(d.income)}
			<g role="presentation" onpointerenter={() => (hover = i)} onpointerleave={() => (hover = null)}>
				<rect x={pad.l + slot * i} y={pad.t} width={slot} height={innerH} fill="transparent" />
				<rect
					x={cx(i) - bw / 2}
					y={top}
					width={bw}
					height={Math.max(0, y(0) - top)}
					rx="4"
					fill={d.weekday === 0 ? 'var(--color-primary-300)' : 'var(--color-primary-500)'}
					opacity={hover == null || hover === i ? 1 : 0.5}
				>
					<title>{d.day}: {formatFull(d.income)}</title>
				</rect>
				<text x={cx(i)} y={height - 10} text-anchor="middle" class="text-[10.5px] {d.weekday === 1 ? 'fill-fg font-bold' : 'fill-muted'}">{d.day}</text>
			</g>
		{/each}
		{#if showExpense}
			<path d={line} fill="none" stroke="var(--color-accent-600)" stroke-width="2" stroke-linejoin="round" />
			{#each rows as d, i (d.day)}
				<circle cx={cx(i)} cy={y(d.expense)} r="2.6" fill="var(--surface)" stroke="var(--color-accent-600)" stroke-width="1.6" />
			{/each}
		{/if}
		{#each shown as m (m.n)}
			{@const top = y(rows[m.i].income)}
			{@const my = Math.max(14, top - 22)}
			<line x1={cx(m.i)} x2={cx(m.i)} y1={my + 11} y2={top} stroke="var(--ink)" stroke-width="1.2" />
			<circle cx={cx(m.i)} cy={my} r="11" fill="var(--ink)" />
			<text x={cx(m.i)} y={my} dy="0.35em" text-anchor="middle" class="fill-ink-fg text-[11px] font-bold">{m.n}</text>
		{/each}
		{#if hover != null}
			{@const tw = 98}
			{@const tx = Math.min(w - tw - 4, Math.max(pad.l, cx(hover) - tw / 2))}
			<g pointer-events="none">
				<rect x={tx} y={2} width={tw} height="22" rx="6" fill="var(--ink)" />
				<text x={tx + tw / 2} y={13} dy="0.35em" text-anchor="middle" class="fill-ink-fg text-[11px] font-semibold">{formatFull(rows[hover].income)}</text>
			</g>
		{/if}
	</svg>
	{#if incomeLabel || (showExpense && expenseLabel)}
		<p class="label-mono mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
			<span class="inline-flex items-center gap-2"><span class="size-2.5 rounded-sm bg-primary-500"></span>{incomeLabel}</span>
			{#if showExpense}<span class="inline-flex items-center gap-2"><span class="h-0.5 w-4 bg-accent-600"></span>{expenseLabel}</span>{/if}
		</p>
	{/if}
</div>
