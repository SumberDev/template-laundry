<script>
	/**
	 * Donat SVG + legenda. <DonutChart data={[{ label: t('x'), value: 40 }]} centerLabel={t('total')} ariaLabel={t('...')} />
	 * Warna default diambil dari skala primer & aksen (bukan biru/ungu).
	 */
	/** @type {{ data: { label: string, value: number, color?: string }[], centerLabel?: string, centerValue?: string, format?: (v: number) => string, ariaLabel: string, class?: string }} */
	let { data, centerLabel, centerValue, format = (v) => String(v), ariaLabel, class: klass = '' } = $props();

	const palette = [
		'var(--color-primary-500)',
		'var(--color-accent-400)',
		'var(--color-primary-300)',
		'var(--color-accent-600)',
		'var(--color-primary-800)',
		'var(--muted)'
	];
	const R = 60;
	const C = 2 * Math.PI * R;
	const total = $derived(data.reduce((s, d) => s + d.value, 0) || 1);
	const segments = $derived.by(() => {
		let acc = 0;
		return data.map((d, i) => {
			const len = (d.value / total) * C;
			const seg = { ...d, color: d.color ?? palette[i % palette.length], len, offset: acc };
			acc += len;
			return seg;
		});
	});
</script>

<div class="flex min-w-0 flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row {klass}">
	<div class="relative size-44 shrink-0">
		<svg viewBox="0 0 160 160" class="size-full -rotate-90" role="img" aria-label={ariaLabel}>
			<circle cx="80" cy="80" r={R} fill="none" stroke="var(--surface-2)" stroke-width="18" />
			{#each segments as s, i (i)}
				<circle
					cx="80"
					cy="80"
					r={R}
					fill="none"
					stroke={s.color}
					stroke-width="18"
					stroke-dasharray="{Math.max(0, s.len - 2)} {C}"
					stroke-dashoffset={-s.offset}
				/>
			{/each}
		</svg>
		{#if centerLabel || centerValue}
			<div class="absolute inset-0 grid place-content-center text-center">
				{#if centerValue}<p class="font-display text-[15px] leading-tight font-extrabold text-fg tabular-nums">{centerValue}</p>{/if}
				{#if centerLabel}<p class="text-[11px] text-muted">{centerLabel}</p>{/if}
			</div>
		{/if}
	</div>
	<ul class="grid w-full min-w-0 grid-cols-1 gap-2 text-sm sm:flex-1">
		{#each segments as s, i (i)}
			<li class="flex items-center justify-between gap-3">
				<span class="flex min-w-0 items-center gap-2">
					<span class="size-2.5 shrink-0 rounded-full" style="background: {s.color}"></span>
					<span class="truncate text-fg">{s.label}</span>
				</span>
				<span class="text-muted tabular-nums">{format(s.value)}</span>
			</li>
		{/each}
	</ul>
</div>
