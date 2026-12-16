<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Check from '@lucide/svelte/icons/check';
	import Navigation from '@lucide/svelte/icons/navigation';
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
	import { makePickups, makeCustomers, COURIERS, PICKUP_STATUSES, TODAY_KEY, dayKey } from '$lib/data/laundry.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { STATUS_TONE } from '$lib/config/status.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	const customers = makeCustomers();
	const DAY = 86400000;
	const keys = { yesterday: dayKey(new Date(REF_DATE.getTime() - DAY)), today: TODAY_KEY, tomorrow: dayKey(new Date(REF_DATE.getTime() + DAY)) };
	/** @param {string} date */
	const dayName = (date) => (date === keys.today ? 'today' : date === keys.tomorrow ? 'tomorrow' : 'yesterday');

	let pickups = $state(makePickups().map((p) => ({ ...p, when: `${p.date} ${String(p.hour).padStart(2, '0')}` })));
	let day = $state('today');
	let nextNo = 100;

	const today = $derived(pickups.filter((p) => p.date === keys.today).sort((a, b) => a.hour - b.hour));
	const courierTone = /** @type {const} */ (['coral', 'laguna', 'ink']);
	const chips = $derived([
		{ value: 'all', label: t('pickup.all'), count: pickups.length },
		...(['yesterday', 'today', 'tomorrow']).map((d) => ({ value: d, label: t(`pickup.day.${d}`), count: pickups.filter((p) => p.date === keys[/** @type {'today'} */ (d)]).length }))
	]);
	const rows = $derived(day === 'all' ? pickups : pickups.filter((p) => p.date === keys[/** @type {'today'} */ (day)]));
	const columns = $derived([
		{ key: 'when', label: t('pickup.col.when'), sortable: true },
		{ key: 'customer', label: t('pickup.col.customer'), sortable: true },
		{ key: 'type', label: t('pickup.col.type'), hideBelow: /** @type {const} */ ('sm') },
		{ key: 'courier', label: t('pickup.col.courier'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'status', label: t('pickup.col.status'), sortable: true }
	]);

	/** @param {string} id */
	function advance(id) {
		const row = pickups.find((p) => p.id === id);
		if (!row) return;
		const next = row.status === 'scheduled' ? 'ontheway' : row.status === 'ontheway' ? 'done' : null;
		if (!next) return;
		pickups = pickups.map((p) => (p.id === id ? { ...p, status: next } : p));
		toast.success(t('pickup.advanced', { id, status: t(`status.${next}`) }));
	}

	// --- form ---
	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state('');
	const blank = () => ({ customerId: customers[0].id, date: keys.today, hour: '10', courier: COURIERS[0], type: 'pickup', status: 'scheduled', note: '' });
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
		form = { customerId: row.customerId, date: row.date, hour: String(row.hour), courier: row.courier, type: row.type, status: row.status, note: row.note };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.note.length > 80) errors.note = t('validation.maxLength', { max: 80 });
		if (Object.keys(errors).length) return;
		const c = customers.find((x) => x.id === form.customerId) ?? customers[0];
		const hour = Number(form.hour);
		const patch = {
			customerId: c.id,
			customer: c.name,
			address: c.address,
			date: form.date,
			hour,
			slot: `${String(hour).padStart(2, '0')}.00-${String(hour + 1).padStart(2, '0')}.00`,
			when: `${form.date} ${String(hour).padStart(2, '0')}`,
			courier: form.courier,
			type: form.type,
			status: form.status,
			note: form.note.trim()
		};
		if (editingId) {
			pickups = pickups.map((p) => (p.id === editingId ? { ...p, ...patch } : p));
			toast.success(t('toast.updated'));
		} else {
			pickups = [{ id: `JP-${String(nextNo++).padStart(3, '0')}`, ...patch }, ...pickups];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		pickups = pickups.filter((p) => p.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.pickups')} · {t('brand.name')}</title></svelte:head>

<PageHeader eyebrow="M04" title={t('pickup.title')} description={t('pickup.subtitle')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}>
			<Plus class="size-4" aria-hidden="true" />
			{t('pickup.add')}
		</Button>
	{/snippet}
</PageHeader>

<section aria-labelledby="routes-h" class="mb-10">
	<h2 id="routes-h" class="label-mono mb-4 text-muted">{t('pickup.routesToday')}</h2>
	<div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
		{#each COURIERS as name, ci (name)}
			{@const stops = today.filter((p) => p.courier === name)}
			<Card title={name} description={t('pickup.stops', { n: stops.length })} tone={courierTone[ci]} padded={false}>
				{#if stops.length}
					<ol class="px-5 py-4">
						{#each stops as s (s.id)}
							<li class="relative grid grid-cols-[3.2rem_minmax(0,1fr)] gap-x-2 pb-5 last:pb-0">
								<span class="label-mono num pt-0.5 text-muted">{s.slot.slice(0, 5)}</span>
								<div class="min-w-0 border-l border-fg/20 pl-3">
									<p class="truncate text-sm font-semibold">{s.customer}</p>
									<p class="truncate text-xs text-muted">{s.address}</p>
									{#if s.note}<p class="mt-0.5 truncate text-xs text-muted italic">{s.note}</p>{/if}
									<div class="mt-2 flex flex-wrap items-center gap-1.5">
										<Badge tone={s.type === 'pickup' ? 'primary' : 'accent'}>{t(`pickup.type.${s.type}`)}</Badge>
										<Badge tone={STATUS_TONE[s.status]} dot>{t(`status.${s.status}`)}</Badge>
										{#if s.status === 'scheduled' || s.status === 'ontheway'}
											<button
												type="button"
												class="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold text-primary hover:bg-primary-soft"
												onclick={() => advance(s.id)}
											>
												{#if s.status === 'scheduled'}<Navigation class="size-4" aria-hidden="true" />{t('pickup.go')}{:else}<Check class="size-4" aria-hidden="true" />{t('pickup.finish')}{/if}
											</button>
										{/if}
									</div>
								</div>
							</li>
						{/each}
					</ol>
				{:else}
					<p class="px-5 py-8 text-center text-sm text-muted">{t('pickup.noStops')}</p>
				{/if}
			</Card>
		{/each}
	</div>
</section>

<h2 class="label-mono mb-4 text-muted">{t('pickup.allTitle')}</h2>
<Chips class="mb-5" bind:value={day} options={chips} ariaLabel={t('pickup.filterDay')} />
<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'customer', 'address', 'courier']} searchPlaceholder={t('pickup.search')} emptyText={t('pickup.empty')} pageSize={8}>
		{#snippet cell(row, col)}
			{#if col.key === 'when'}
				<span class="block font-semibold text-fg">{t(`pickup.day.${dayName(row.date)}`)}</span>
				<span class="num block text-xs whitespace-nowrap text-muted">{row.slot}</span>
			{:else if col.key === 'customer'}
				<span class="block font-semibold text-fg">{row.customer}</span>
				<span class="block max-w-[16rem] truncate text-xs text-muted">{row.address}</span>
			{:else if col.key === 'type'}
				<Badge tone={row.type === 'pickup' ? 'primary' : 'accent'}>{t(`pickup.type.${row.type}`)}</Badge>
			{:else if col.key === 'courier'}
				<span class="whitespace-nowrap">{row.courier}</span>
			{:else if col.key === 'status'}
				<Badge tone={STATUS_TONE[row.status]} dot>{t(`status.${row.status}`)}</Badge>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			<div class="inline-flex gap-0.5">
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

<Modal bind:open title={editingId ? t('pickup.edit') : t('pickup.add')} description={t('pickup.formHint')}>
	<form id="pickup-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Select label={t('pickup.col.customer')} bind:value={form.customerId} options={customers.map((c) => ({ value: c.id, label: c.name }))} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('pickup.col.day')} bind:value={form.date} options={['yesterday', 'today', 'tomorrow'].map((d) => ({ value: keys[/** @type {'today'} */ (d)], label: t(`pickup.day.${d}`) }))} />
			<Select label={t('pickup.col.hour')} bind:value={form.hour} options={Array.from({ length: 10 }, (_, i) => ({ value: String(i + 8), label: `${String(i + 8).padStart(2, '0')}.00-${String(i + 9).padStart(2, '0')}.00` }))} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('pickup.col.courier')} bind:value={form.courier} options={COURIERS.map((c) => ({ value: c, label: c }))} />
			<Select label={t('pickup.col.type')} bind:value={form.type} options={['pickup', 'dropoff'].map((x) => ({ value: x, label: t(`pickup.type.${x}`) }))} />
		</div>
		<Select label={t('pickup.col.status')} bind:value={form.status} options={PICKUP_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
		<Textarea label={t('pickup.col.note')} bind:value={form.note} rows={2} error={errors.note} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="pickup-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<ConfirmDelete bind:open={confirmOpen} item={deletingId} onconfirm={remove} />
