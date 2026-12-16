<script>
	import ArrowDownRight from '@lucide/svelte/icons/arrow-down-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import Check from '@lucide/svelte/icons/check';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Phone from '@lucide/svelte/icons/phone';
	import Mail from '@lucide/svelte/icons/mail';
	import Logo from '$lib/layout/Logo.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import Wave from '$lib/layout/Wave.svelte';
	import Button from '$lib/components/Button.svelte';
	import ThreeCanvas from '$lib/three/ThreeCanvas.svelte';
	import DrumFallback from '$lib/landing/DrumFallback.svelte';
	import BusyHours from '$lib/charts/BusyHours.svelte';
	import SampleNota from '$lib/landing/SampleNota.svelte';
	import SampleTarif from '$lib/landing/SampleTarif.svelte';
	import SampleMember from '$lib/landing/SampleMember.svelte';
	import SampleRoute from '$lib/landing/SampleRoute.svelte';
	import SampleKas from '$lib/landing/SampleKas.svelte';
	import { t, tm } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	const modules = $derived(/** @type {{ code: string, name: string, hint: string, fn: string, note: string }[]} */ (tm('landing.modules')));
	const plans = $derived(/** @type {{ name: string, price: string, cta: string }[]} */ (tm('landing.price.plans')));
	const rows = $derived(/** @type {{ group?: string, label?: string, v?: string[] }[]} */ (tm('landing.price.rows')));
	const faqs = $derived(/** @type {{ q: string, a: string }[]} */ (tm('landing.faq.items')));
	const navItems = $derived([
		{ href: '#indeks', label: t('landing.nav.index') },
		{ href: '#spesifikasi', label: t('landing.nav.spec') },
		{ href: '#jam-sibuk', label: t('landing.nav.busy') },
		{ href: '#tarif', label: t('landing.nav.price') },
		{ href: '#tanya', label: t('landing.nav.faq') }
	]);
</script>

<svelte:head>
	<title>{t('brand.name')}: {t('landing.metaTitle')}</title>
</svelte:head>

<a
	href="#main"
	class="sr-only z-[60] rounded-lg bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
	>{t('a11y.skipToContent')}</a
>

<header class="sticky top-0 z-40 border-b border-fg/15 bg-page">
	<div class="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
		<Logo />
		<nav class="hidden items-center gap-1 lg:flex" aria-label={t('a11y.mainNav')}>
			{#each navItems as item (item.href)}
				<a href={item.href} class="label-mono rounded-lg px-3 py-3 text-muted hover:bg-surface-2 hover:text-fg">{item.label}</a>
			{/each}
		</nav>
		<div class="flex items-center gap-0.5 sm:gap-1">
			<LangToggle />
			<ThemeToggle />
			<Button href={link('/login')} size="sm" class="ml-1 h-10">{t('landing.nav.login')}</Button>
		</div>
	</div>
</header>

<main id="main">
	<!-- Hero: daftar isi modul + spesimen 3D -->
	<section id="indeks" class="border-b border-fg/15">
		<div class="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8 lg:pb-16">
			<p class="label-mono flex items-center justify-between gap-4 border-b border-fg pb-3 text-muted">
				<span>{t('brand.name')} / {t('landing.hero.meta')}</span>
				<span class="hidden sm:inline">{t('landing.hero.edition')}</span>
			</p>

			<div class="mt-8 grid grid-cols-1 gap-x-10 gap-y-10 lg:mt-12 lg:grid-cols-12">
				<div class="lg:col-span-7">
					<h1 class="font-display text-[2.7rem] leading-[0.96] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-[4.4rem]">
						{t('landing.hero.title')}
					</h1>
					<p class="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{t('landing.hero.lead')}</p>
					<div class="mt-8 flex flex-wrap gap-3">
						<Button href={link('/dashboard')} size="lg">{t('landing.hero.cta')}</Button>
						<Button href="#tarif" size="lg" variant="outline">{t('landing.hero.cta2')}</Button>
					</div>
				</div>

				<figure class="overflow-hidden rounded-[var(--radius-card)] border border-fg/30 bg-surface-2 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-start">
					<div class="label-mono flex items-center justify-between border-b border-fg/20 px-4 py-2.5 text-muted">
						<span>{t('landing.figure.label')}</span>
						<span>{t('landing.figure.scale')}</span>
					</div>
					<ThreeCanvas
						class="mx-auto aspect-[1/1.02] w-full max-w-[26rem] text-fg lg:max-w-none"
						load={() => import('$lib/three/scenes/drum.js')}
						label={t('landing.figure.aria')}
					>
						{#snippet fallback()}
							<div class="grid size-full place-items-center p-6"><DrumFallback /></div>
						{/snippet}
					</ThreeCanvas>
					<figcaption class="border-t border-fg/20 px-4 py-3 text-[13px] leading-snug text-muted">
						<span class="label-mono mr-2 text-fg">{t('landing.figure.name')}</span>{t('landing.figure.caption')}
					</figcaption>
				</figure>

				<div class="lg:col-span-7">
					<p class="label-mono mb-3 text-muted">{t('landing.hero.indexTitle')}</p>
					<ol class="border-t border-fg">
						{#each modules as m, i (m.code)}
							<li class="border-b border-fg/20">
								<a
									href="#{m.code.toLowerCase()}"
									class="group grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-1 py-4 transition hover:bg-primary-soft sm:grid-cols-[3.4rem_1fr_auto]"
								>
									<span class="label-mono text-primary">{m.code}</span>
									<span class="min-w-0">
										<span class="font-display block text-2xl leading-none font-bold sm:text-[1.7rem]">{m.name}</span>
										<span class="mt-1.5 block text-[13px] text-muted">{m.hint}</span>
									</span>
									<span class="label-mono flex items-center gap-2 text-muted">
										<span class="hidden sm:inline">{t('landing.hero.page')} {String(i + 1).padStart(2, '0')}</span>
										<ArrowDownRight class="size-4 transition group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
									</span>
								</a>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		</div>
	</section>

	<!-- Spesifikasi modul -->
	<section id="spesifikasi" class="scroll-mt-16">
		<div class="mx-auto w-full max-w-[1200px] px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
			<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
				<p class="label-mono text-primary lg:col-span-3">{t('landing.spec.eyebrow')}</p>
				<h2 class="font-display text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl lg:col-span-9">{t('landing.spec.title')}</h2>
			</div>
		</div>

		{#snippet head(/** @type {{ code: string, name: string }} */ m)}
			<div>
				<p class="label-mono text-primary">{m.code}</p>
				<h3 class="font-display mt-2 text-[2rem] leading-[1.02] font-extrabold tracking-tight text-balance">{m.name}</h3>
			</div>
		{/snippet}
		{#snippet note(/** @type {string} */ text)}
			<div class="mt-6 border-l-2 border-primary-500 pl-4">
				<p class="label-mono text-muted">{t('landing.spec.tech')}</p>
				<p class="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted">{text}</p>
			</div>
		{/snippet}

		{#if modules.length >= 5}
			<!-- M01: judul | teks | potongan UI -->
			<article id="m01" class="mt-10 scroll-mt-20 border-t border-fg">
				<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-8 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
					<div class="lg:col-span-3">{@render head(modules[0])}</div>
					<div class="lg:col-span-4">
						<p class="text-lg leading-relaxed">{modules[0].fn}</p>
						{@render note(modules[0].note)}
					</div>
					<div class="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"><SampleNota /></div>
				</div>
			</article>

			<!-- M02: potongan UI lebar di kiri -->
			<article id="m02" class="scroll-mt-20 border-t border-fg/30">
				<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-8 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
					<div class="order-2 mx-auto w-full max-w-lg lg:order-1 lg:col-span-6 lg:max-w-none"><SampleTarif /></div>
					<div class="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
						{@render head(modules[1])}
						<p class="mt-5 text-lg leading-relaxed">{modules[1].fn}</p>
						{@render note(modules[1].note)}
					</div>
				</div>
			</article>

			<!-- M03: potongan UI di tengah, teks di kanan -->
			<article id="m03" class="scroll-mt-20 border-t border-fg/30">
				<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-8 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
					<div class="lg:col-span-3">{@render head(modules[2])}</div>
					<div class="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"><SampleMember /></div>
					<div class="lg:col-span-4 lg:pt-2">
						<p class="text-lg leading-relaxed">{modules[2].fn}</p>
						{@render note(modules[2].note)}
					</div>
				</div>
			</article>

			<!-- M04: judul dan teks sejajar, rute lebar di bawah -->
			<article id="m04" class="scroll-mt-20 border-t border-fg/30">
				<div class="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
					<div class="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
						<div class="lg:col-span-3">{@render head(modules[3])}</div>
						<p class="text-lg leading-relaxed lg:col-span-5">{modules[3].fn}</p>
						<div class="lg:col-span-4 lg:-mt-6">{@render note(modules[3].note)}</div>
					</div>
					<div class="mt-8"><SampleRoute /></div>
				</div>
			</article>

			<!-- M05: teks sempit, grafik besar -->
			<article id="m05" class="scroll-mt-20 border-y border-fg/30">
				<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-8 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
					<div class="lg:col-span-4">
						{@render head(modules[4])}
						<p class="mt-5 text-lg leading-relaxed">{modules[4].fn}</p>
						{@render note(modules[4].note)}
					</div>
					<div class="min-w-0 lg:col-span-8"><SampleKas /></div>
				</div>
			</article>
		{/if}
	</section>

	<!-- Jam sibuk: pita koral dengan ombak -->
	<section id="jam-sibuk" class="mt-14 scroll-mt-16 lg:mt-20">
		<Wave fill="var(--color-primary-500)" />
		<div class="bg-primary-500 text-primary-950">
			<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-12 gap-y-10 px-4 pt-4 pb-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-14">
				<div class="lg:col-span-5">
					<p class="label-mono">{t('landing.busy.eyebrow')}</p>
					<h2 class="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-5xl">{t('landing.busy.title')}</h2>
					<p class="mt-5 max-w-md text-base leading-relaxed">{t('landing.busy.text')}</p>
					<figure class="mt-8 border-t border-primary-950/40 pt-5">
						<blockquote class="font-display text-xl leading-snug font-semibold text-balance">{t('landing.busy.quote')}</blockquote>
						<figcaption class="label-mono mt-3">{t('landing.busy.by')}</figcaption>
					</figure>
				</div>
				<div class="min-w-0 self-end lg:col-span-7">
					<div class="rounded-[var(--radius-card)] border border-primary-950/40 p-4 sm:p-5">
						<BusyHours tone="ink" />
						<p class="label-mono mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
							<span class="inline-flex items-center gap-2"><span class="size-3 rounded-[3px] bg-primary-950 opacity-15"></span>{t('landing.busy.low')}</span>
							<span class="inline-flex items-center gap-2"><span class="size-3 rounded-[3px] bg-primary-950"></span>{t('landing.busy.high')}</span>
							<span class="ml-auto">{t('landing.busy.sample')}</span>
						</p>
					</div>
				</div>
			</div>
		</div>
		<Wave fill="var(--color-primary-500)" flip />
	</section>

	<!-- Tarif: tabel perbandingan -->
	<section id="tarif" class="scroll-mt-16">
		<div class="mx-auto w-full max-w-[1200px] px-4 pt-12 pb-14 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
			<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
				<p class="label-mono text-primary lg:col-span-3">{t('landing.price.eyebrow')}</p>
				<div class="lg:col-span-9">
					<h2 class="font-display text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">{t('landing.price.title')}</h2>
					<p class="mt-4 max-w-xl text-muted">{t('landing.price.subtitle')}</p>
				</div>
			</div>

			<div class="relative mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-fg/25">
				<table class="w-full min-w-[40rem] border-collapse text-left text-sm">
					<caption class="sr-only">{t('landing.price.caption')}</caption>
					<thead>
						<tr class="align-bottom">
							<th scope="col" class="sticky left-0 z-10 w-[10rem] min-w-[10rem] bg-surface px-4 py-5 sm:w-[34%] sm:px-5"><span class="label-mono text-muted">{t('landing.price.feature')}</span></th>
							{#each plans as p, i (p.name)}
								<th scope="col" class="px-4 py-5 sm:px-5 {i === 1 ? 'bg-primary-soft' : 'bg-surface'}">
									<span class="label-mono block text-muted">{p.name}</span>
									<span class="font-display num mt-2 block text-[1.7rem] leading-none font-extrabold">{p.price}</span>
									<span class="mt-1 block text-xs font-normal text-muted">{t('landing.price.perMonth')}</span>
								</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each rows as r, ri (ri)}
							{#if r.group}
								<tr>
									<th scope="colgroup" colspan="4" class="label-mono sticky left-0 border-t border-fg bg-surface-2 px-4 py-2.5 text-fg sm:px-5">{r.group}</th>
								</tr>
							{:else}
								<tr class="border-t border-line">
									<th scope="row" class="sticky left-0 z-10 bg-surface px-4 py-3 font-medium sm:px-5">{r.label}</th>
									{#each r.v ?? [] as v, i (i)}
										<td class="px-4 py-3 sm:px-5 {i === 1 ? 'bg-primary-soft/60' : ''}">
											{#if v === 'y'}
												<Check class="size-5 text-[var(--ok-fg)]" aria-hidden="true" /><span class="sr-only">{t('landing.price.yes')}</span>
											{:else if v === 'n'}
												<Minus class="size-5 text-muted" aria-hidden="true" /><span class="sr-only">{t('landing.price.no')}</span>
											{:else}
												<span class="num">{v}</span>
											{/if}
										</td>
									{/each}
								</tr>
							{/if}
						{/each}
					</tbody>
					<tfoot>
						<tr class="border-t border-fg">
							<td class="sticky left-0 bg-surface px-4 py-4 sm:px-5"></td>
							{#each plans as p, i (p.name)}
								<td class="px-4 py-4 sm:px-5 {i === 1 ? 'bg-primary-soft' : ''}">
									<a href={link('/register')} class="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary hover:underline">{p.cta}<ArrowUpRight class="size-4" aria-hidden="true" /></a>
								</td>
							{/each}
						</tr>
					</tfoot>
				</table>
			</div>
			<p class="label-mono mt-4 text-muted">{t('landing.price.note')}</p>
		</div>
	</section>

	<!-- Tanya jawab -->
	<section id="tanya" class="scroll-mt-16 border-t border-fg">
		<div class="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-x-10 gap-y-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
			<div class="lg:col-span-4">
				<p class="label-mono text-primary">{t('landing.faq.eyebrow')}</p>
				<h2 class="font-display mt-3 text-4xl leading-none font-extrabold tracking-tight text-balance">{t('landing.faq.title')}</h2>
				<p class="mt-4 max-w-xs text-sm text-muted">{t('landing.faq.subtitle')}</p>
			</div>
			<div class="lg:col-span-8">
				{#each faqs as f, i (i)}
					<details name="faq" class="group border-b border-fg/25 first:border-t first:border-t-fg">
						<summary class="flex min-h-14 cursor-pointer list-none items-center gap-4 py-4 pr-1">
							<span class="label-mono w-9 shrink-0 text-primary">Q{String(i + 1).padStart(2, '0')}</span>
							<span class="font-display min-w-0 flex-1 text-lg leading-snug font-bold">{f.q}</span>
							<Plus class="size-5 shrink-0 transition group-open:rotate-45" aria-hidden="true" />
						</summary>
						<p class="max-w-2xl pb-6 pl-[3.25rem] text-[15px] leading-relaxed text-muted">{f.a}</p>
					</details>
				{/each}
			</div>
		</div>
	</section>
</main>

<footer class="mt-6">
	<Wave fill="var(--ink)" />
	<div class="bg-ink text-ink-fg">
		<div class="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-8 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
				<div class="lg:col-span-5">
					<p class="font-display text-6xl leading-none font-extrabold tracking-tight sm:text-7xl">{t('brand.name')}</p>
					<p class="mt-4 max-w-xs text-sm text-ink-fg/75">{t('brand.tagline')}</p>
				</div>
				<div class="lg:col-span-3">
					<p class="label-mono text-accent-300">{t('landing.footer.menu')}</p>
					<ul class="mt-3 grid grid-cols-1 gap-0.5 text-sm">
						{#each navItems as item (item.href)}
							<li><a href={item.href} class="inline-flex min-h-10 items-center hover:text-accent-300">{item.label}</a></li>
						{/each}
						<li><a href={link('/dashboard')} class="inline-flex min-h-10 items-center hover:text-accent-300">{t('landing.hero.cta')}</a></li>
					</ul>
				</div>
				<div class="lg:col-span-4">
					<p class="label-mono text-accent-300">{t('landing.footer.contact')}</p>
					<ul class="mt-3 grid grid-cols-1 gap-3 text-sm text-ink-fg/90" data-i18n-ignore>
						<li class="flex items-start gap-3"><MapPin class="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden="true" /><span>Jl. Kaliurang Km 7 No. 18, Sleman, DI Yogyakarta</span></li>
						<li class="flex items-center gap-3"><Phone class="size-4 shrink-0 text-accent-300" aria-hidden="true" /><span class="num">0812-5550-0142</span></li>
						<li class="flex items-center gap-3"><Mail class="size-4 shrink-0 text-accent-300" aria-hidden="true" /><span>halo@bilasku.test</span></li>
					</ul>
					<p class="mt-4 text-xs text-ink-fg/65">{t('landing.footer.fiction')}</p>
				</div>
			</div>
			<div class="label-mono mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-ink-fg/25 pt-5 text-ink-fg/75">
				<span>{t('landing.footer.rights')}</span>
				<a href="https://sumberdev.com" class="inline-flex min-h-8 items-center hover:text-accent-300">{t('landing.footer.credit')}</a>
			</div>
		</div>
	</div>
</footer>
