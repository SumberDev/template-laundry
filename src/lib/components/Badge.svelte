<script>
	/** <Badge tone="success">{t('status.paid')}</Badge> */
	/** @type {{ tone?: 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info', dot?: boolean, class?: string, children?: import('svelte').Snippet }} */
	let { tone = 'neutral', dot = false, class: klass = '', children } = $props();

	const tones = {
		neutral: 'bg-surface-2 text-muted',
		primary: 'bg-primary-soft text-primary-soft-fg',
		accent: 'bg-accent-soft text-accent-soft-fg',
		success: 'bg-[var(--ok-bg)] text-[var(--ok-fg)]',
		warning: 'bg-[var(--warn-bg)] text-[var(--warn-fg)]',
		danger: 'bg-[var(--bad-bg)] text-[var(--bad-fg)]',
		info: 'bg-[var(--info-bg)] text-[var(--info-fg)]'
	};
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs leading-none font-semibold whitespace-nowrap {tones[
		tone
	]} {klass}"
>
	{#if dot}<span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>{/if}
	{@render children?.()}
</span>
