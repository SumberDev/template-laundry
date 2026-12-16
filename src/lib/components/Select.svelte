<script>
	/**
	 * <Select label={t('x')} bind:value options={[{ value: 'paid', label: t('status.paid') }]} />
	 */
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	/** @type {{ label?: string, value?: any, options?: { value: any, label: string }[], id?: string, hint?: string, error?: string, class?: string, [key: string]: any }} */
	let {
		label,
		value = $bindable(''),
		options = [],
		id: idProp,
		hint,
		error,
		class: klass = '',
		...rest
	} = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);
</script>

<div class="flex flex-col gap-1.5 {klass}">
	{#if label}<label for={id} class="text-sm font-medium text-fg">{label}</label>{/if}
	<div class="relative">
		<select
			{id}
			bind:value
			aria-invalid={error ? 'true' : undefined}
			class="h-11 w-full min-w-0 appearance-none rounded-xl border bg-surface pr-9 pl-3 text-sm text-fg transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 {error
				? 'border-red-500'
				: 'border-line'}"
			{...rest}
		>
			{#each options as opt (opt.value)}
				<option value={opt.value}>{opt.label}</option>
			{/each}
		</select>
		<ChevronDown class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
	</div>
	{#if error}<p class="text-xs text-red-600 dark:text-red-400">{error}</p>{:else if hint}<p class="text-xs text-muted">{hint}</p>{/if}
</div>
