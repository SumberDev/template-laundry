<script>
	/** Judul halaman dashboard. `eyebrow` = label mono kecil (nomor modul). */
	/** @type {{ title: string, description?: string, eyebrow?: string, actions?: import('svelte').Snippet }} */
	let { title, description, eyebrow, actions } = $props();
</script>

<div class="mb-6 flex flex-col gap-4 border-b border-fg/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
	<div class="min-w-0">
		{#if eyebrow}<p class="label-mono mb-2 text-primary">{eyebrow}</p>{/if}
		<h1 class="sr-only">{title}</h1>
		{#if description}<p class="max-w-2xl text-sm text-muted">{description}</p>{/if}
	</div>
	{#if actions}<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>{/if}
</div>
