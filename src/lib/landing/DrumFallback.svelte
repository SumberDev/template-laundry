<script>
	/** Gambar statis mesin cuci depan, dipakai saat WebGL tidak ada atau selama 3D dimuat. */
	/** @type {{ class?: string }} */
	let { class: klass = '' } = $props();
</script>

<svg viewBox="0 0 240 280" class="mx-auto h-full max-h-full w-auto max-w-full {klass}" fill="none" aria-hidden="true">
	<ellipse cx="120" cy="266" rx="82" ry="8" fill="currentColor" opacity="0.1" />
	<rect x="40" y="14" width="160" height="246" rx="22" class="fill-surface" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" />
	<circle cx="76" cy="46" r="10" class="fill-primary-500" />
	<rect x="108" y="38" width="64" height="16" rx="4" fill="currentColor" opacity="0.8" />
	<rect x="94" y="42" width="8" height="8" rx="2" class="fill-accent-500" />
	<circle cx="120" cy="156" r="68" class="stroke-accent-500" stroke-width="12" />
	<circle cx="120" cy="156" r="58" fill="currentColor" opacity="0.82" />
	<path d="M72 164c8 0 8-8 16-8s8 8 16 8 8-8 16-8 8 8 16 8 8-8 16-8 8 8 16 8" class="stroke-primary-300" stroke-width="5" stroke-linecap="round" />
	<path d="M80 140a44 44 0 0 1 80 0" class="stroke-white/40" stroke-width="3" stroke-linecap="round" />
	<circle cx="196" cy="70" r="8" class="stroke-accent-500" stroke-width="2" />
	<circle cx="210" cy="42" r="5" class="stroke-accent-500" stroke-width="2" />
</svg>
