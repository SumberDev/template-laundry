<script>
	/** Dialog konfirmasi hapus. <ConfirmDelete bind:open item="LD-0412" onconfirm={remove} /> */
	import Modal from './Modal.svelte';
	import Button from './Button.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ open?: boolean, item?: string, onconfirm: () => void }} */
	let { open = $bindable(false), item = '', onconfirm } = $props();
</script>

<Modal bind:open title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm leading-relaxed text-muted">{t('confirm.deleteText', { item })}</p>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={onconfirm}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
