<script>
	/** Halaman auth berpola dokumen fisik: formulir dibentuk seperti nota laundry (perforasi, nomor seri, stempel). Tampilan saja. */
	import Logo from '$lib/layout/Logo.svelte';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	let { children } = $props();

	/** Lebar garis kode batang (piksel), tetap supaya hasil render deterministik. */
	const bars = [2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2];
	const barRects = bars.reduce(
		(acc, w, i) => {
			const x = acc.x;
			acc.x += w + 2;
			if (i % 2 === 0) acc.items.push({ x, w: w + 1 });
			else acc.x += 1;
			return acc;
		},
		{ x: 0, items: /** @type {{ x: number, w: number }[]} */ ([]) }
	);
</script>

<div class="flex min-h-dvh flex-col bg-surface-2 px-4 py-5 sm:px-8">
	<header class="mx-auto flex w-full max-w-md items-center justify-between gap-3">
		<Logo />
		<div class="flex items-center gap-0.5">
			<LangToggle />
			<ThemeToggle />
		</div>
	</header>

	<main id="main" class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
		<div class="nota relative">
			<div class="relative border-x border-fg/15 bg-surface px-5 pt-9 pb-6 sm:px-8">
				<div class="flex items-start justify-between gap-3">
					<div class="min-w-0">
						<p class="label-mono text-muted">{t('auth.nota.label')}</p>
						<p class="label-mono mt-1.5 text-fg">{t('auth.nota.serial')}</p>
					</div>
					<div class="stamp label-mono shrink-0 -rotate-6 text-center text-primary" aria-hidden="true">
						<span class="block text-[0.8125rem] font-bold">{t('auth.nota.stamp')}</span>
						<span class="mt-0.5 block text-[0.625rem]">{t('auth.nota.stampSub')}</span>
					</div>
				</div>

				<div class="my-5 border-t-2 border-dashed border-fg/25"></div>

				{@render children()}

				<div class="relative -mx-5 mt-8 sm:-mx-8">
					<div class="border-t-2 border-dashed border-fg/25"></div>
					<span class="notch left-0 -translate-x-1/2"></span>
					<span class="notch right-0 translate-x-1/2"></span>
				</div>
				<p class="label-mono mt-3 text-center text-muted">{t('auth.nota.tear')}</p>
				<div class="mt-4 flex items-end justify-between gap-4">
					<svg viewBox="0 0 {barRects.x} 28" class="h-7 w-32 text-fg" fill="currentColor" aria-hidden="true">
						{#each barRects.items as b, i (i)}<rect x={b.x} y="0" width={b.w} height="28" />{/each}
					</svg>
					<p class="label-mono text-right text-muted">{t('auth.nota.copy')}</p>
				</div>
				<p class="mt-4 text-center text-xs text-muted">{t('auth.demoNote')}</p>
			</div>
		</div>
	</main>
</div>

<style>
	.nota::before,
	.nota::after {
		content: '';
		display: block;
		height: 0.75rem;
		background-image: radial-gradient(circle at 50% 0, var(--surface-2) 0.3rem, transparent 0.34rem);
		background-size: 1rem 0.75rem;
		background-color: var(--surface);
		border-inline: 1px solid color-mix(in oklab, var(--fg) 15%, transparent);
	}
	.nota::after {
		background-image: radial-gradient(circle at 50% 100%, var(--surface-2) 0.3rem, transparent 0.34rem);
	}
	.stamp {
		border: 2px solid currentColor;
		border-radius: 0.5rem;
		padding: 0.35rem 0.6rem;
		outline: 1px solid currentColor;
		outline-offset: 2px;
	}
	.notch {
		position: absolute;
		top: 50%;
		width: 1.1rem;
		height: 1.1rem;
		margin-top: -0.55rem;
		border-radius: 9999px;
		background: var(--surface-2);
		border: 1px solid color-mix(in oklab, var(--fg) 15%, transparent);
	}
</style>
