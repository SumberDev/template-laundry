<script>
	/** Potongan UI M04: rute tiga kurir. */
	import Badge from '$lib/components/Badge.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	const couriers = [
		{ name: 'Dedi Saputra', tone: /** @type {const} */ ('coral'), stops: [['08.00', 'Perum Griya Asri Blok C4 No. 9', 'pickup', 'done'], ['09.00', 'Kos Putri Melati, Seturan', 'dropoff', 'ontheway'], ['10.00', 'Jl. Gejayan No. 41', 'pickup', 'scheduled']] },
		{ name: 'Slamet Riyadi', tone: /** @type {const} */ ('laguna'), stops: [['08.00', 'Jl. Kaliurang Km 7 No. 112', 'dropoff', 'done'], ['09.00', 'Penginapan Mawar Indah', 'pickup', 'done'], ['11.00', 'Jl. Godean Km 3 No. 20', 'dropoff', 'scheduled']] },
		{ name: 'Agung Prasetyo', tone: /** @type {const} */ ('ink'), stops: [['09.00', 'Jl. Magelang Km 5 No. 77', 'pickup', 'ontheway'], ['10.00', 'Klinik Pratama Sehat Ibu', 'dropoff', 'scheduled'], ['13.00', 'Jl. Wates Km 6 No. 3', 'pickup', 'scheduled']] }
	];
	const head = { coral: 'bg-primary-500 text-primary-950', laguna: 'bg-accent-400 text-accent-950', ink: 'bg-ink text-ink-fg' };
	const tones = /** @type {const} */ ({ done: 'success', ontheway: 'warning', scheduled: 'neutral' });
</script>

<div data-i18n-ignore class="grid grid-cols-1 gap-4 md:grid-cols-3">
	{#each couriers as c (c.name)}
		<div class="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-fg/20 bg-surface">
			<p class="font-display px-4 py-2.5 text-base font-bold {head[c.tone]}">{c.name}</p>
			<ol class="relative px-4 py-3">
				{#each c.stops as [time, addr, type, st], i (time)}
					<li class="relative grid grid-cols-[3rem_1fr] gap-x-2 pb-4 last:pb-1">
						<span class="label-mono pt-0.5 text-muted">{time}</span>
						<div class="min-w-0 border-l border-fg/20 pl-3">
							<p class="truncate text-sm font-medium">{addr}</p>
							<div class="mt-1.5 flex flex-wrap items-center gap-1.5">
								<Badge tone={type === 'pickup' ? 'primary' : 'accent'}>{t(`pickup.type.${type}`)}</Badge>
								<Badge tone={tones[/** @type {'done'|'ontheway'|'scheduled'} */ (st)]} dot>{t(`status.${st}`)}</Badge>
							</div>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	{/each}
</div>
