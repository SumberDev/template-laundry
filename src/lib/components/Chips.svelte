<script>
	/**
	 * Filter berbentuk label (satu pilihan aktif). Di layar sempit bisa digeser ke samping di dalam wadahnya.
	 * <Chips bind:value options={[{ value: 'all', label: 'Semua', count: 120 }]} ariaLabel="..." />
	 */
	/** @type {{ value?: string, options: { value: string, label: string, count?: number }[], ariaLabel: string, class?: string }} */
	let { value = $bindable('all'), options, ariaLabel, class: klass = '' } = $props();
</script>

<div class="relative -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 {klass}">
	<div class="flex w-max gap-2 sm:w-auto sm:flex-wrap" role="group" aria-label={ariaLabel}>
		{#each options as o (o.value)}
			<button
				type="button"
				aria-pressed={value === o.value}
				class="inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-[13px] font-semibold whitespace-nowrap transition
					{value === o.value ? 'border-ink bg-ink text-ink-fg' : 'border-fg/20 text-fg hover:bg-surface-2'}"
				onclick={() => (value = o.value)}
			>
				{o.label}
				{#if o.count != null}<span class="num text-xs {value === o.value ? 'text-ink-fg/75' : 'text-muted'}">{o.count}</span>{/if}
			</button>
		{/each}
	</div>
</div>
