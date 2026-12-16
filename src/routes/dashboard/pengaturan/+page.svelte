<script>
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import Switch from '$lib/components/Switch.svelte';
	import { theme } from '$lib/stores/theme.svelte.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import { initials } from '$lib/utils/format.js';

	let profile = $state({
		name: 'Sri Wahyuni',
		email: 'sri@bilasku.test',
		phone: '0812-5550-0142',
		shop: 'Laundry Kilau Sleman',
		address: 'Jl. Kaliurang Km 7 No. 18, Sleman'
	});
	let notif = $state({ late: true, ready: true, pickup: false, weekly: true });
	let saving = $state(false);

	const themeOptions = $derived([
		{ value: 'system', label: t('theme.system') },
		{ value: 'light', label: t('theme.light') },
		{ value: 'dark', label: t('theme.dark') }
	]);
	const langOptions = $derived([
		{ value: 'id', label: t('lang.id') },
		{ value: 'en', label: t('lang.en') }
	]);

	/** @param {SubmitEvent} e */
	async function save(e) {
		e.preventDefault();
		saving = true;
		await new Promise((r) => setTimeout(r, 500));
		saving = false;
		toast.success(t('toast.saved'));
	}
</script>

<svelte:head><title>{t('nav.settings')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

<div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
	<Card title={t('settings.profile')} description={t('settings.profileHint')} class="xl:col-span-2">
		<form class="grid grid-cols-1 gap-4" onsubmit={save}>
			<div class="flex items-center gap-4">
				<span class="font-display grid size-16 shrink-0 place-items-center rounded-2xl bg-accent text-xl font-extrabold text-accent-fg">{initials(profile.name)}</span>
				<div class="min-w-0">
					<p class="truncate font-semibold text-fg">{profile.name}</p>
					<p class="text-sm text-muted">{t('settings.role')}</p>
				</div>
			</div>
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Input label={t('form.fullName')} bind:value={profile.name} />
				<Input label={t('settings.shop')} bind:value={profile.shop} />
				<Input label={t('form.email')} type="email" bind:value={profile.email} />
				<Input label={t('form.phone')} type="tel" bind:value={profile.phone} />
			</div>
			<Textarea label={t('form.address')} bind:value={profile.address} rows={2} />
			<div><Button type="submit" loading={saving}>{t('action.saveChanges')}</Button></div>
		</form>
	</Card>

	<div class="grid grid-cols-1 content-start gap-6">
		<Card title={t('settings.appearance')} tone="ink">
			<div class="grid grid-cols-1 gap-4">
				<Select label={t('settings.theme')} value={theme.mode} options={themeOptions} onchange={(e) => theme.set(/** @type {any} */ (e.currentTarget.value))} />
				<Select label={t('settings.language')} value={i18n.locale} options={langOptions} onchange={(e) => i18n.set(/** @type {any} */ (e.currentTarget.value))} />
			</div>
		</Card>
		<Card title={t('settings.notifications')} description={t('settings.notificationsHint')}>
			<div class="grid grid-cols-1 gap-4">
				<Switch bind:checked={notif.late} label={t('settings.n.late')} />
				<Switch bind:checked={notif.ready} label={t('settings.n.ready')} />
				<Switch bind:checked={notif.pickup} label={t('settings.n.pickup')} />
				<Switch bind:checked={notif.weekly} label={t('settings.n.weekly')} />
			</div>
		</Card>
	</div>
</div>
