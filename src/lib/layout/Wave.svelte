<script>
	/**
	 * Pemisah ombak geometris: busur setengah lingkaran berulang (hanya garis atau terisi).
	 * `fill` = warna isi (CSS), `stroke` = warna garis. Bentuk tak berubah antar ukuran layar.
	 */
	/** @type {{ fill?: string, stroke?: string, flip?: boolean, size?: number, class?: string }} */
	let { fill, stroke, flip = false, size = 28, class: klass = '' } = $props();

	const COUNT = 80;
	const r = $derived(size / 2);
	const top = 2;
	const line = $derived(
		`M0 ${top + r}` + Array.from({ length: COUNT }, () => ` a${r} ${r} 0 0 1 ${size} 0`).join('')
	);
	const area = $derived(`${line} V${top + r + r + 6} H0 Z`);
	const h = $derived(top + r + r + 6);
</script>

<div class="pointer-events-none w-full overflow-hidden leading-[0] {flip ? 'rotate-180' : ''} {klass}" aria-hidden="true">
	<svg width={COUNT * size} height={h} viewBox="0 0 {COUNT * size} {h}" class="block max-w-none" fill="none">
		{#if fill}<path d={area} style:fill={fill} />{/if}
		{#if stroke}<path d={line} style:stroke={stroke} stroke-width="1.5" />{/if}
	</svg>
</div>
