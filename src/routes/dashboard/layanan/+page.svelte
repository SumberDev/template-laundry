<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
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
	import Switch from '$lib/components/Switch.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { makeServices, SERVICE_GROUPS, UNITS } from '$lib/data/laundry.js';
	import { formatRupiah } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	let services = $state(makeServices());
	let group = $state('all');
	let nextNo = 29;

	const groupTone = /** @type {const} */ ({ kiloan: 'primary', ekspres: 'warning', satuan: 'accent', tambahan: 'neutral' });
	const chips = $derived([
		{ value: 'all', label: t('services.all'), count: services.length },
		...SERVICE_GROUPS.map((g) => ({ value: g, label: t(`group.${g}`), count: services.filter((s) => s.group === g).length }))
	]);
	const rows = $derived(group === 'all' ? services : services.filter((s) => s.group === group));
	const columns = $derived([
		{ key: 'name', label: t('services.col.name'), sortable: true },
		{ key: 'group', label: t('services.col.group'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'price', label: t('services.col.price'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'hours', label: t('services.col.duration'), sortable: true, hideBelow: /** @type {const} */ ('sm') },
		{ key: 'active', label: t('services.col.status') }
	]);

	/** @param {number} h */
	const duration = (h) => (h === 0 ? t('services.addon') : h < 24 ? t('dur.hours', { n: h }) : t('dur.days', { n: h / 24 }));

	// --- kalkulator tarif ---
	const billable = $derived(services.filter((s) => s.group !== 'tambahan' && s.active));
	let calcId = $state('LYN-001');
	let calcQty = $state('3');
	let perfume = $state(false);
	const calcService = $derived(billable.find((s) => s.id === calcId) ?? billable[0]);
	const calcTotal = $derived.by(() => {
		const q = Math.max(0, Number(calcQty) || 0);
		const perfumeRate = services.find((s) => s.name === 'Pewangi Premium')?.price ?? 0;
		return calcService ? Math.round((calcService.price * q + (perfume && calcService.unit === 'kg' ? perfumeRate * q : 0)) / 500) * 500 : 0;
	});

	// --- form ---
	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state('');
	const blank = () => ({ name: '', group: 'kiloan', unit: 'kg', price: '', hours: '48', active: true });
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
		form = { name: row.name, group: row.group, unit: row.unit, price: String(row.price), hours: String(row.hours), active: row.active };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.name.trim().length < 3) errors.name = t('validation.required');
		const price = Number(form.price);
		if (!Number.isFinite(price) || price <= 0) errors.price = t('validation.positive');
		const hours = Number(form.hours);
		if (!Number.isInteger(hours) || hours < 0) errors.hours = t('validation.integer');
		if (Object.keys(errors).length) return;
		const patch = { name: form.name.trim(), group: form.group, unit: form.unit, price, hours, active: form.active };
		if (editingId) {
			services = services.map((s) => (s.id === editingId ? { ...s, ...patch } : s));
			toast.success(t('toast.updated'));
		} else {
			services = [{ id: `LYN-${String(nextNo++).padStart(3, '0')}`, ...patch }, ...services];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		services = services.filter((s) => s.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.services')} · {t('brand.name')}</title></svelte:head>

<PageHeader eyebrow="M02" title={t('services.title')} description={t('services.subtitle')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}>
			<Plus class="size-4" aria-hidden="true" />
			{t('services.add')}
		</Button>
	{/snippet}
</PageHeader>

<div class="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
	<div class="min-w-0">
		<Chips class="mb-5" bind:value={group} options={chips} ariaLabel={t('services.filterGroup')} />
		<Card>
			<DataTable {rows} {columns} searchKeys={['id', 'name']} searchPlaceholder={t('services.search')} emptyText={t('services.empty')}>
				{#snippet cell(row, col)}
					{#if col.key === 'name'}
						<span class="block font-semibold text-fg">{row.name}</span>
						<span class="label-mono block text-muted">{row.id}</span>
					{:else if col.key === 'group'}
						<Badge tone={groupTone[/** @type {'kiloan'} */ (row.group)]}>{t(`group.${row.group}`)}</Badge>
					{:else if col.key === 'price'}
						<span class="num font-semibold whitespace-nowrap text-fg">{formatRupiah(row.price)}</span>
						<span class="block text-xs text-muted">/ {t(`unit.${row.unit}`)}</span>
					{:else if col.key === 'hours'}
						<span class="num whitespace-nowrap text-muted">{duration(row.hours)}</span>
					{:else if col.key === 'active'}
						<Badge tone={row.active ? 'success' : 'neutral'} dot>{row.active ? t('services.on') : t('services.off')}</Badge>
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
	</div>

	<aside class="min-w-0 xl:pt-[3.75rem]">
		<Card title={t('services.calc.title')} description={t('services.calc.hint')} tone="laguna" class="xl:sticky xl:top-24">
			<div class="grid grid-cols-1 gap-4">
				<Select label={t('services.calc.service')} bind:value={calcId} options={billable.map((s) => ({ value: s.id, label: s.name }))} />
				<Input label={t('services.calc.qty', { unit: calcService ? t(`unit.${calcService.unit}`) : '' })} type="number" inputmode="decimal" min="0" step="0.5" bind:value={calcQty} />
				<Checkbox bind:checked={perfume} label={t('services.calc.perfume')} />
				<div class="border-t border-dashed border-fg/30 pt-4">
					<p class="label-mono text-muted">{t('services.calc.total')}</p>
					<p class="num font-display mt-1 text-4xl leading-none font-extrabold">{formatRupiah(calcTotal)}</p>
					{#if calcService}<p class="num mt-2 text-xs text-muted">{formatRupiah(calcService.price)} / {t(`unit.${calcService.unit}`)}, {duration(calcService.hours)}</p>{/if}
				</div>
			</div>
		</Card>
	</aside>
</div>

<Modal bind:open title={editingId ? t('services.edit') : t('services.add')} description={t('services.formHint')}>
	<form id="service-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Input label={t('services.col.name')} bind:value={form.name} required error={errors.name} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('services.col.group')} bind:value={form.group} options={SERVICE_GROUPS.map((g) => ({ value: g, label: t(`group.${g}`) }))} />
			<Select label={t('services.col.unit')} bind:value={form.unit} options={UNITS.map((u) => ({ value: u, label: t(`unit.${u}`) }))} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('services.col.price')} type="number" inputmode="numeric" min="0" step="500" bind:value={form.price} required error={errors.price} />
			<Input label={t('services.hoursLabel')} type="number" inputmode="numeric" min="0" step="1" bind:value={form.hours} error={errors.hours} hint={t('services.hoursHint')} />
		</div>
		<Switch bind:checked={form.active} label={t('services.activeLabel')} description={t('services.activeHint')} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="service-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<ConfirmDelete bind:open={confirmOpen} item={deletingId} onconfirm={remove} />
