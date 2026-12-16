<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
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
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { makeOrders, makeCustomers, makeServices, ORDER_STATUSES, PAY_METHODS, isOverdue } from '$lib/data/laundry.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah, formatDate, formatTime, formatWeekdayShort, formatNumber } from '$lib/utils/format.js';
	import { STATUS_TONE } from '$lib/config/status.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const customers = makeCustomers();
	const services = makeServices().filter((s) => s.group !== 'tambahan');
	let orders = $state(makeOrders());
	let status = $state('all');
	let nextNo = 513;

	const counts = $derived({
		all: orders.length,
		late: orders.filter(isOverdue).length,
		...Object.fromEntries(ORDER_STATUSES.map((s) => [s, orders.filter((o) => o.status === s).length]))
	});
	const chips = $derived([
		{ value: 'all', label: t('orders.all'), count: counts.all },
		...ORDER_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`), count: counts[/** @type {'received'} */ (s)] })),
		{ value: 'late', label: t('status.late'), count: counts.late }
	]);
	const rows = $derived(status === 'all' ? orders : status === 'late' ? orders.filter(isOverdue) : orders.filter((o) => o.status === status));
	const columns = $derived([
		{ key: 'id', label: t('orders.col.id'), sortable: true },
		{ key: 'customer', label: t('orders.col.customer'), sortable: true },
		{ key: 'service', label: t('orders.col.service'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'dueAt', label: t('orders.col.due'), sortable: true, hideBelow: /** @type {const} */ ('sm') },
		{ key: 'status', label: t('orders.col.status'), sortable: true },
		{ key: 'total', label: t('orders.col.total'), sortable: true, align: /** @type {const} */ ('right') }
	]);

	/** @param {{ unit: string, qty: number }} o */
	const qtyText = (o) => `${formatNumber(o.qty, i18n.intl)} ${t(`unit.${o.unit}`)}`;

	// --- form ---
	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state('');
	const blank = () => ({ customerId: customers[0].id, serviceId: services[0].id, qty: '', status: 'received', payment: 'cash', paid: false, note: '' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));
	const picked = $derived(services.find((s) => s.id === form.serviceId) ?? services[0]);
	const estimate = $derived(Math.round((picked.price * (Number(form.qty) || 0)) / 500) * 500);

	function openNew() {
		editingId = null;
		form = blank();
		errors = {};
		open = true;
	}
	/** @param {any} row */
	function openEdit(row) {
		editingId = row.id;
		form = { customerId: row.customerId, serviceId: row.serviceId, qty: String(row.qty), status: row.status, payment: row.payment, paid: row.paid, note: row.note };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		const qty = Number(form.qty);
		if (!Number.isFinite(qty) || qty <= 0) errors.qty = t('validation.positive');
		if (Object.keys(errors).length) return;
		const c = customers.find((x) => x.id === form.customerId) ?? customers[0];
		const s = picked;
		const patch = {
			customerId: c.id,
			customer: c.name,
			phone: c.phone,
			serviceId: s.id,
			service: s.name,
			group: s.group,
			unit: s.unit,
			qty,
			total: estimate,
			status: form.status,
			paid: form.paid || form.status === 'pickedup',
			payment: form.payment,
			note: form.note.trim()
		};
		if (editingId) {
			orders = orders.map((o) => (o.id === editingId ? { ...o, ...patch } : o));
			toast.success(t('toast.updated'));
		} else {
			const now = REF_DATE.getTime();
			orders = [
				{ id: `LD-${String(nextNo++).padStart(4, '0')}`, ...patch, channel: 'walkin', createdAt: new Date(now).toISOString(), dueAt: new Date(now + (s.hours || 48) * 3600000).toISOString() },
				...orders
			];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		orders = orders.filter((o) => o.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
	/** @param {any} row */
	function advance(row) {
		const next = ORDER_STATUSES[ORDER_STATUSES.indexOf(row.status) + 1];
		if (!next) return;
		orders = orders.map((o) => (o.id === row.id ? { ...o, status: next, paid: next === 'pickedup' ? true : o.paid } : o));
		toast.success(t('orders.advanced', { id: row.id, status: t(`status.${next}`) }));
	}
</script>

<svelte:head><title>{t('nav.orders')} · {t('brand.name')}</title></svelte:head>

<PageHeader eyebrow="M01" title={t('orders.title')} description={t('orders.subtitle')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}>
			<Plus class="size-4" aria-hidden="true" />
			{t('orders.add')}
		</Button>
	{/snippet}
</PageHeader>

<Chips class="mb-5" bind:value={status} options={chips} ariaLabel={t('orders.filterStatus')} />

<Card padded={false}>
	<div class="p-5">
		<DataTable {rows} {columns} searchKeys={['id', 'customer', 'service', 'phone']} searchPlaceholder={t('orders.search')} emptyText={t('orders.empty')}>
			{#snippet cell(row, col)}
				{#if col.key === 'id'}
					<span class="label-mono whitespace-nowrap text-fg">{row.id}</span>
				{:else if col.key === 'customer'}
					<span class="block font-semibold text-fg">{row.customer}</span>
					<span class="num block text-xs text-muted">{qtyText(row)}{row.channel === 'pickup' ? ` · ${t('orders.viaPickup')}` : ''}</span>
				{:else if col.key === 'service'}
					<span class="block text-fg">{row.service}</span>
					{#if row.note}<span class="block max-w-[14rem] truncate text-xs text-muted">{row.note}</span>{/if}
				{:else if col.key === 'dueAt'}
					<span class="num whitespace-nowrap text-muted">{formatWeekdayShort(row.dueAt, i18n.intl)}, {formatDate(row.dueAt, 'medium', i18n.intl)}<span class="block text-xs">{formatTime(row.dueAt, i18n.intl)}</span></span>
				{:else if col.key === 'status'}
					<div class="flex flex-col items-start gap-1.5">
						<Badge tone={STATUS_TONE[row.status]} dot>{t(`status.${row.status}`)}</Badge>
						{#if isOverdue(row)}<Badge tone="danger">{t('status.late')}</Badge>{/if}
						<span class="flex gap-0.5" aria-hidden="true">
							{#each ORDER_STATUSES as s, i (s)}
								<span class="h-1 w-3.5 rounded-full {i <= ORDER_STATUSES.indexOf(row.status) ? 'bg-primary-500' : 'bg-line'}"></span>
							{/each}
						</span>
					</div>
				{:else if col.key === 'total'}
					<span class="num font-semibold whitespace-nowrap text-fg">{formatRupiah(row.total)}</span>
					<span class="block text-xs {row.paid ? 'text-[var(--ok-fg)]' : 'text-[var(--bad-fg)]'}">{row.paid ? t('orders.paid') : t('orders.unpaid')}</span>
				{/if}
			{/snippet}
			{#snippet actions(row)}
				<div class="inline-flex gap-0.5">
					<Button variant="ghost" size="icon" disabled={row.status === 'pickedup'} aria-label={t('orders.advance')} title={t('orders.advance')} onclick={() => advance(row)}>
						<ChevronsRight class="size-[18px]" aria-hidden="true" />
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
	</div>
</Card>

<Modal bind:open title={editingId ? t('orders.edit') : t('orders.add')} description={t('orders.formHint')}>
	<form id="order-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Select label={t('orders.col.customer')} bind:value={form.customerId} options={customers.map((c) => ({ value: c.id, label: c.name }))} />
		<Select label={t('orders.col.service')} bind:value={form.serviceId} options={services.map((s) => ({ value: s.id, label: s.name }))} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('orders.qty', { unit: t(`unit.${picked.unit}`) })} type="number" inputmode="decimal" min="0" step="0.5" bind:value={form.qty} required error={errors.qty} />
			<div class="flex flex-col justify-end rounded-xl bg-surface-2 px-3 py-2">
				<span class="label-mono text-muted">{t('orders.estimate')}</span>
				<span class="num font-display text-xl font-bold">{formatRupiah(estimate)}</span>
			</div>
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('orders.col.status')} bind:value={form.status} options={ORDER_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
			<Select label={t('orders.col.payment')} bind:value={form.payment} options={PAY_METHODS.map((p) => ({ value: p, label: t(`payment.${p}`) }))} />
		</div>
		<Textarea label={t('orders.note')} bind:value={form.note} rows={2} />
		<Checkbox bind:checked={form.paid} label={t('orders.markPaid')} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="order-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<ConfirmDelete bind:open={confirmOpen} item={deletingId} onconfirm={remove} />
