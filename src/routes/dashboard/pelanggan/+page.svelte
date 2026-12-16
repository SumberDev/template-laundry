<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Eye from '@lucide/svelte/icons/eye';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Chips from '$lib/components/Chips.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import { makeCustomers, makeOrders, SEGMENTS } from '$lib/data/laundry.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah, formatDate, formatNumber } from '$lib/utils/format.js';
	import { STATUS_TONE } from '$lib/config/status.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const allOrders = makeOrders();
	/** Gabungkan riwayat nota ke tiap pelanggan. */
	const withStats = () =>
		makeCustomers().map((c) => {
			const mine = allOrders.filter((o) => o.customerId === c.id);
			return { ...c, orders: mine.length, spent: mine.reduce((s, o) => s + o.total, 0), lastAt: mine[0]?.createdAt ?? c.joinedAt };
		});
	let customers = $state(withStats());
	let segment = $state('all');
	let nextNo = 43;

	const segTone = /** @type {const} */ ({ umum: 'neutral', member: 'accent', mitra: 'primary' });
	const chips = $derived([
		{ value: 'all', label: t('customers.all'), count: customers.length },
		...SEGMENTS.map((s) => ({ value: s, label: t(`segment.${s}`), count: customers.filter((c) => c.segment === s).length }))
	]);
	const rows = $derived(segment === 'all' ? customers : customers.filter((c) => c.segment === segment));
	const columns = $derived([
		{ key: 'name', label: t('customers.col.name'), sortable: true },
		{ key: 'segment', label: t('customers.col.segment'), sortable: true },
		{ key: 'deposit', label: t('customers.col.deposit'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'orders', label: t('customers.col.orders'), sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('sm') },
		{ key: 'lastAt', label: t('customers.col.last'), sortable: true, hideBelow: /** @type {const} */ ('lg') }
	]);

	// --- detail ---
	let detailOpen = $state(false);
	let detailId = $state('');
	let topup = $state('');
	let topupError = $state('');
	const detail = $derived(customers.find((c) => c.id === detailId));
	const history = $derived(allOrders.filter((o) => o.customerId === detailId).slice(0, 5));
	/** @param {string} id */
	function openDetail(id) {
		detailId = id;
		topup = '';
		topupError = '';
		detailOpen = true;
	}
	function doTopup() {
		const v = Number(topup);
		if (!Number.isFinite(v) || v < 10000) {
			topupError = t('customers.topupMin');
			return;
		}
		topupError = '';
		customers = customers.map((c) => (c.id === detailId ? { ...c, deposit: c.deposit + v } : c));
		topup = '';
		toast.success(t('customers.topupDone'));
	}

	// --- form ---
	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state('');
	const blank = () => ({ name: '', phone: '', address: '', segment: 'umum', deposit: '0' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	function openNew() {
		editingId = null;
		form = blank();
		errors = {};
		open = true;
	}
	/** @param {any} row */
	function openEdit(row) {
		editingId = row.id;
		form = { name: row.name, phone: row.phone, address: row.address, segment: row.segment, deposit: String(row.deposit) };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.name.trim().length < 3) errors.name = t('validation.required');
		if (!/^08\d{2}[-\s]?\d{3,4}[-\s]?\d{3,4}$/.test(form.phone.trim())) errors.phone = t('validation.phone');
		if (form.address.trim().length < 5) errors.address = t('validation.required');
		const deposit = Number(form.deposit);
		if (!Number.isFinite(deposit) || deposit < 0) errors.deposit = t('validation.integer');
		if (Object.keys(errors).length) return;
		const patch = { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), segment: form.segment, deposit };
		if (editingId) {
			customers = customers.map((c) => (c.id === editingId ? { ...c, ...patch } : c));
			toast.success(t('toast.updated'));
		} else {
			customers = [{ id: `PLG-${String(nextNo++).padStart(3, '0')}`, ...patch, joinedAt: REF_DATE.toISOString(), orders: 0, spent: 0, lastAt: REF_DATE.toISOString() }, ...customers];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		customers = customers.filter((c) => c.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.customers')} · {t('brand.name')}</title></svelte:head>

<PageHeader eyebrow="M03" title={t('customers.title')} description={t('customers.subtitle')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}>
			<Plus class="size-4" aria-hidden="true" />
			{t('customers.add')}
		</Button>
	{/snippet}
</PageHeader>

<Chips class="mb-5" bind:value={segment} options={chips} ariaLabel={t('customers.filterSegment')} />

<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'name', 'phone', 'address']} searchPlaceholder={t('customers.search')} emptyText={t('customers.empty')}>
		{#snippet cell(row, col)}
			{#if col.key === 'name'}
				<span class="block font-semibold text-fg">{row.name}</span>
				<span class="num block text-xs text-muted">{row.phone}</span>
			{:else if col.key === 'segment'}
				<Badge tone={segTone[/** @type {'umum'} */ (row.segment)]}>{t(`segment.${row.segment}`)}</Badge>
			{:else if col.key === 'deposit'}
				<span class="num font-semibold whitespace-nowrap {row.deposit ? 'text-fg' : 'text-muted'}">{formatRupiah(row.deposit)}</span>
			{:else if col.key === 'orders'}
				<span class="num">{formatNumber(row.orders, i18n.intl)}</span>
			{:else if col.key === 'lastAt'}
				<span class="num whitespace-nowrap text-muted">{formatDate(row.lastAt, 'medium', i18n.intl)}</span>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			<div class="inline-flex gap-0.5">
				<Button variant="ghost" size="icon" aria-label={t('action.view')} title={t('action.view')} onclick={() => openDetail(row.id)}>
					<Eye class="size-4" aria-hidden="true" />
				</Button>
				<Button variant="ghost" size="icon" aria-label={t('action.edit')} title={t('action.edit')} onclick={() => openEdit(row)}>
					<Pencil class="size-4" aria-hidden="true" />
				</Button>
				<Button
					variant="ghost"
					size="icon"
					class="text-[var(--bad-fg)]"
					aria-label={t('action.delete')}
					title={t('action.delete')}
					onclick={() => {
						deletingId = row.id;
						confirmOpen = true;
					}}
				>
					<Trash2 class="size-4" aria-hidden="true" />
				</Button>
			</div>
		{/snippet}
	</DataTable>
</Card>

<Modal bind:open={detailOpen} title={detail?.name ?? ''} description={detail ? `${detail.id} · ${detail.phone}` : ''} size="md">
	{#if detail}
		<div class="grid grid-cols-1 gap-5">
			<p class="text-sm text-muted">{detail.address}</p>
			<div class="rounded-2xl bg-accent-soft p-4">
				<p class="label-mono text-accent-soft-fg">{t('customers.balance')}</p>
				<p class="num font-display mt-1 text-3xl leading-none font-extrabold text-accent-soft-fg">{formatRupiah(detail.deposit)}</p>
				{#if detail.segment === 'member'}
					<form class="mt-4 flex flex-wrap items-start gap-2" onsubmit={(e) => { e.preventDefault(); doTopup(); }} novalidate>
						<Input class="min-w-0 flex-1 basis-40" aria-label={t('customers.topupLabel')} placeholder={t('customers.topupLabel')} type="number" inputmode="numeric" min="0" step="5000" bind:value={topup} error={topupError} />
						<Button type="submit" variant="accent">{t('customers.topup')}</Button>
					</form>
				{/if}
			</div>
			<div>
				<p class="label-mono mb-2 text-muted">{t('customers.history')}</p>
				{#if history.length}
					<ul>
						{#each history as o (o.id)}
							<li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line py-2.5 text-sm">
								<span class="label-mono text-fg">{o.id}</span>
								<span class="min-w-0 flex-1 truncate text-muted">{o.service}</span>
								<Badge tone={STATUS_TONE[o.status]} dot>{t(`status.${o.status}`)}</Badge>
								<span class="num font-semibold">{formatRupiah(o.total)}</span>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text-sm text-muted">{t('customers.noHistory')}</p>
				{/if}
			</div>
		</div>
	{/if}
	{#snippet footer()}
		<Button variant="outline" onclick={() => (detailOpen = false)}>{t('action.close')}</Button>
	{/snippet}
</Modal>

<Modal bind:open title={editingId ? t('customers.edit') : t('customers.add')} description={t('customers.formHint')}>
	<form id="customer-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Input label={t('customers.col.name')} bind:value={form.name} required error={errors.name} autocomplete="off" />
		<Input label={t('form.phone')} type="tel" inputmode="tel" bind:value={form.phone} required error={errors.phone} hint={t('customers.phoneHint')} />
		<Textarea label={t('form.address')} bind:value={form.address} rows={2} error={errors.address} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('customers.col.segment')} bind:value={form.segment} options={SEGMENTS.map((s) => ({ value: s, label: t(`segment.${s}`) }))} />
			<Input label={t('customers.col.deposit')} type="number" inputmode="numeric" min="0" step="5000" bind:value={form.deposit} error={errors.deposit} />
		</div>
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="customer-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<ConfirmDelete bind:open={confirmOpen} item={deletingId} onconfirm={remove} />
