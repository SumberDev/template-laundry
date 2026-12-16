<script>
	/**
	 * Kartu konten. tone="coral|laguna|ink" memberi header berwarna (gaya label cucian).
	 * <Card title={t('x')} description={t('y')} tone="coral">{#snippet actions()}...{/snippet} isi </Card>
	 */
	/** @type {{ title?: string, description?: string, padded?: boolean, tone?: 'plain'|'coral'|'laguna'|'ink', class?: string, actions?: import('svelte').Snippet, children?: import('svelte').Snippet, [key: string]: any }} */
	let { title, description, padded = true, tone = 'plain', class: klass = '', actions, children, ...rest } = $props();

	const heads = {
		plain: 'border-b border-line',
		coral: 'bg-primary-500 text-primary-950',
		laguna: 'bg-accent-400 text-accent-950',
		ink: 'bg-ink text-ink-fg'
	};
	const sub = { plain: 'text-muted', coral: 'text-primary-950', laguna: 'text-accent-950', ink: 'text-ink-fg/70' };
</script>

<section class="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-fg/15 bg-surface {klass}" {...rest}>
	{#if title || actions}
		<header class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 {heads[tone]}">
			<div class="min-w-0">
				{#if title}<h2 class="font-display text-base leading-tight font-bold {tone === 'plain' ? 'text-fg' : ''}">{title}</h2>{/if}
				{#if description}<p class="mt-0.5 text-[13px] {sub[tone]}">{description}</p>{/if}
			</div>
			{#if actions}<div class="flex shrink-0 items-center gap-2">{@render actions()}</div>{/if}
		</header>
	{/if}
	<div class={padded ? 'p-5' : ''}>
		{@render children?.()}
	</div>
</section>
