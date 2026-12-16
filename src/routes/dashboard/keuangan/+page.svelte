<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Printer from '@lucide/svelte/icons/printer';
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
	import DailyBars from '$lib/charts/DailyBars.svelte';
	import DonutChart from '$lib/charts/DonutChart.svelte';
	import { makeCash, makeDaily, CASH_IN, CASH_OUT, PAY_METHODS } from '$lib/data/laundry.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah, formatRupiahShort, formatDate } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const daily = makeDaily();
	const chartData = $derived(
		daily.map((d) => ({ day: String(new Date(d.date).getUTCDate()), weekday: d.weekday, income: d.income, expense: d.expense }))
	);
	const totalIn = daily.reduce((s, d) => s + d.income, 0);
	const totalOut = daily.reduce((s, d) => s + d.expense, 0);

	let entries = $state(makeCash());
	let kind = $state('all');
	let nextNo = 65;

	const outByCat = $derived(
		CASH_OUT.map((c) => ({ label: t(`cash.cat.${c}`), value: entries.filter((e) => e.type === 'out' && e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((x) => x.value > 0)
	);
	const outTotal = $derived(outByCat.reduce((s, x) => s + x.value, 0));

	const chips = $derived([
		{ value: 'all', label: t('cash.all'), count: entries.length },
		{ value: 'in', label: t('cash.in'), count: entries.filter((e) => e.type === 'in').length },
		{ value: 'out', label: t('cash.out'), count: entries.filter((e) => e.type === 'out').length }
	]);
	const rows = $derived(kind === 'all' ? entries : entries.filter((e) => e.type === kind));
	const sumIn = $derived(rows.filter((e) => e.type === 'in').reduce((s, e) => s + e.amount, 0));
	const sumOut = $derived(rows.filter((e) => e.type === 'out').reduce((s, e) => s + e.amount, 0));
	const columns = $derived([
		{ key: 'date', label: t('cash.col.date'), sortable: true },
		{ key: 'category', label: t('cash.col.category'), sortable: true },
		{ key: 'note', label: t('cash.col.note'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'method', label: t('cash.col.method'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'amount', label: t('cash.col.amount'), sortable: true, align: /** @type {const} */ ('right') }
	]);

	// --- form ---
	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state('');
	const blank = () => ({ type: 'out', category: 'deterjen', amount: '', note: '', method: 'cash' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));
	const cats = $derived(form.type === 'in' ? CASH_IN : CASH_OUT);
	$effect(() => {
		if (!cats.includes(form.category)) form.category = cats[0];
	});

	function openNew() {
		editingId = null;
		form = blank();
		errors = {};
		open = true;
	}
	/** @param {any} row */
	function openEdit(row) {
		editingId = row.id;
		form = { type: row.type, category: row.category, amount: String(row.amount), note: row.note, method: row.method };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		const amount = Number(form.amount);
		if (!Number.isFinite(amount) || amount <= 0) errors.amount = t('validation.positive');
		if (form.note.trim().length < 3) errors.note = t('validation.required');
		if (Object.keys(errors).length) return;
		const patch = { type: form.type, category: form.category, amount, note: form.note.trim(), method: form.method };
		if (editingId) {
			entries = entries.map((e) => (e.id === editingId ? { ...e, ...patch } : e));
			toast.success(t('toast.updated'));
		} else {
			entries = [{ id: `KS-${String(nextNo++).padStart(4, '0')}`, ...patch, date: REF_DATE.toISOString() }, ...entries];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		entries = entries.filter((e) => e.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.cash')} · {t('brand.name')}</title></svelte:head>

<PageHeader eyebrow="M05" title={t('cash.title')} description={t('cash.subtitle')}>
	{#snippet actions()}
		<Button variant="outline" onclick={() => toast.info(t('toast.exportStarted'))}>
			<Printer class="size-4" aria-hidden="true" />
			{t('action.print')}
		</Button>
		<Button data-testid="open-modal" onclick={openNew}>
			<Plus class="size-4" aria-hidden="true" />
			{t('cash.add')}
		</Button>
	{/snippet}
</PageHeader>

<div class="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
	<Card title={t('cash.chart.title')} description={t('cash.chart.sub', { income: formatRupiah(totalIn), expense: formatRupiah(totalOut), profit: formatRupiah(totalIn - totalOut) })} tone="coral">
		<DailyBars
			data={chartData}
			height={300}
			format={(v) => (v === 0 ? '0' : formatRupiahShort(v, i18n.intl).replace('Rp ', ''))}
			formatFull={formatRupiah}
			incomeLabel={t('chart.income')}
			expenseLabel={t('chart.expense')}
			ariaLabel={t('cash.chart.aria')}
		/>
	</Card>
	<Card title={t('cash.donut.title')} description={t('cash.donut.sub')} tone="laguna">
		<DonutChart data={outByCat} format={(v) => formatRupiahShort(v, i18n.intl)} centerValue={formatRupiahShort(outTotal, i18n.intl)} centerLabel={t('cash.donut.center')} ariaLabel={t('cash.donut.aria')} />
	</Card>
</div>

<h2 class="label-mono mt-10 mb-4 text-muted">{t('cash.ledger')}</h2>
<Chips class="mb-5" bind:value={kind} options={chips} ariaLabel={t('cash.filterKind')} />
<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'note', 'category']} searchPlaceholder={t('cash.search')} emptyText={t('cash.empty')}>
		{#snippet cell(row, col)}
			{#if col.key === 'date'}
				<span class="num block whitespace-nowrap text-fg">{formatDate(row.date, 'medium', i18n.intl)}</span>
				<span class="label-mono text-muted">{row.id}</span>
			{:else if col.key === 'category'}
				<Badge tone={row.type === 'in' ? 'success' : 'danger'} dot>{t(`cash.cat.${row.category}`)}</Badge>
			{:else if col.key === 'note'}
				<span class="block max-w-[18rem] truncate text-muted">{row.note}</span>
			{:else if col.key === 'method'}
				<span class="text-muted">{t(`payment.${row.method}`)}</span>
			{:else if col.key === 'amount'}
				<span class="num font-semibold whitespace-nowrap {row.type === 'in' ? 'text-[var(--ok-fg)]' : 'text-[var(--bad-fg)]'}">{row.type === 'in' ? '+' : '-'}{formatRupiah(row.amount)}</span>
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
	<p class="label-mono num mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-4 text-muted">
		<span>{t('cash.in')}: <span class="text-[var(--ok-fg)]">{formatRupiah(sumIn)}</span></span>
		<span>{t('cash.out')}: <span class="text-[var(--bad-fg)]">{formatRupiah(sumOut)}</span></span>
	</p>
</Card>

<Modal bind:open title={editingId ? t('cash.edit') : t('cash.add')} description={t('cash.formHint')}>
	<form id="cash-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('cash.col.type')} bind:value={form.type} options={[{ value: 'in', label: t('cash.in') }, { value: 'out', label: t('cash.out') }]} />
			<Select label={t('cash.col.category')} bind:value={form.category} options={cats.map((c) => ({ value: c, label: t(`cash.cat.${c}`) }))} />
		</div>
		<Input label={t('cash.col.amount')} type="number" inputmode="numeric" min="0" step="5000" bind:value={form.amount} required error={errors.amount} />
		<Input label={t('cash.col.note')} bind:value={form.note} required error={errors.note} />
		<Select label={t('cash.col.method')} bind:value={form.method} options={PAY_METHODS.filter((p) => p !== 'deposit').map((p) => ({ value: p, label: t(`payment.${p}`) }))} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="cash-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<ConfirmDelete bind:open={confirmOpen} item={deletingId} onconfirm={remove} />
