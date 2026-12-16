/**
 * Menu sidebar dashboard. `label` = KUNCI i18n (bukan teks). `href` tanpa base path.
 */
import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import Shirt from '@lucide/svelte/icons/shirt';
import Tags from '@lucide/svelte/icons/tags';
import Users from '@lucide/svelte/icons/users';
import Bike from '@lucide/svelte/icons/bike';
import WalletCards from '@lucide/svelte/icons/wallet-cards';
import Settings from '@lucide/svelte/icons/settings';

/** @typedef {{ href: string, label: string, icon: any, code: string }} NavItem */
/** @type {NavItem[]} */
export const NAV = [
	{ href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard, code: '00' },
	{ href: '/dashboard/pesanan', label: 'nav.orders', icon: Shirt, code: 'M01' },
	{ href: '/dashboard/layanan', label: 'nav.services', icon: Tags, code: 'M02' },
	{ href: '/dashboard/pelanggan', label: 'nav.customers', icon: Users, code: 'M03' },
	{ href: '/dashboard/antar-jemput', label: 'nav.pickups', icon: Bike, code: 'M04' },
	{ href: '/dashboard/keuangan', label: 'nav.cash', icon: WalletCards, code: 'M05' },
	{ href: '/dashboard/pengaturan', label: 'nav.settings', icon: Settings, code: '' }
];

/** Peta href -> kunci label, dipakai breadcrumb dan judul topbar. */
export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
