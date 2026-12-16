/**
 * Data contoh khusus laundry. Semua DETERMINISTIK (seeded), jadi hasil prerender = hasil browser.
 * Nama, alamat, dan nomor telepon fiktif. Ganti dengan data dari API Anda.
 */
import { createRng, FIRST_NAMES, LAST_NAMES, REF_DATE, code } from './dummy.js';

const DAY = 86400000;
const HOUR = 3600000;

/** Hari dalam format yyyy-mm-dd (zona Asia/Jakarta). @param {Date} d */
export function dayKey(d) {
	return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(d);
}
export const TODAY_KEY = dayKey(REF_DATE);

/* ---------------------------------------------------------------- layanan */

export const SERVICE_GROUPS = ['kiloan', 'ekspres', 'satuan', 'tambahan'];
export const UNITS = ['kg', 'pcs', 'm2', 'pair'];

/** [nama, grup, satuan, harga, jam pengerjaan] */
const SERVICE_ROWS = [
	['Cuci Setrika Reguler', 'kiloan', 'kg', 7000, 48],
	['Cuci Lipat', 'kiloan', 'kg', 5500, 48],
	['Setrika Saja', 'kiloan', 'kg', 4500, 24],
	['Cuci Kering Tanpa Setrika', 'kiloan', 'kg', 5000, 48],
	['Cuci Pakaian Bayi', 'kiloan', 'kg', 9000, 48],
	['Cuci Seragam Sekolah', 'kiloan', 'kg', 6500, 48],
	['Kilat 3 Jam', 'ekspres', 'kg', 20000, 3],
	['Ekspres 6 Jam', 'ekspres', 'kg', 15000, 6],
	['Ekspres 24 Jam', 'ekspres', 'kg', 11000, 24],
	['Bed Cover Single', 'satuan', 'pcs', 30000, 72],
	['Bed Cover Double', 'satuan', 'pcs', 40000, 72],
	['Bed Cover King', 'satuan', 'pcs', 50000, 72],
	['Selimut Tebal', 'satuan', 'pcs', 25000, 72],
	['Sprei Double', 'satuan', 'pcs', 20000, 48],
	['Jas Dua Potong', 'satuan', 'pcs', 35000, 72],
	['Blazer', 'satuan', 'pcs', 30000, 72],
	['Kebaya atau Gaun', 'satuan', 'pcs', 45000, 96],
	['Jaket Tebal', 'satuan', 'pcs', 30000, 72],
	['Gorden', 'satuan', 'm2', 12000, 96],
	['Karpet Tipis', 'satuan', 'm2', 15000, 96],
	['Boneka Sedang', 'satuan', 'pcs', 20000, 72],
	['Sepatu Kets', 'satuan', 'pair', 35000, 72],
	['Tas Kain', 'satuan', 'pcs', 40000, 96],
	['Pewangi Premium', 'tambahan', 'kg', 1500, 0],
	['Pelembut Ekstra', 'tambahan', 'kg', 1000, 0],
	['Plastik dan Hanger', 'tambahan', 'pcs', 2000, 0],
	['Kemasan Vakum', 'tambahan', 'pcs', 5000, 0],
	['Antar Jemput di Luar Radius', 'tambahan', 'pcs', 10000, 0]
];

export function makeServices() {
	const rng = createRng(31);
	return SERVICE_ROWS.map(([name, group, unit, price, hours], i) => ({
		id: code(i + 1, 'LYN', 3),
		name,
		group,
		unit,
		price,
		hours,
		active: i === 5 || i === 20 ? false : rng.bool(0.96)
	}));
}

/* -------------------------------------------------------------- pelanggan */

export const SEGMENTS = ['umum', 'member', 'mitra'];
const AREAS = [
	['Perum Griya Asri Blok C', 'Sleman'],
	['Jl. Kaliurang Km 7', 'Sleman'],
	['Jl. Magelang Km 5', 'Sleman'],
	['Jl. Gejayan', 'Yogyakarta'],
	['Jl. Kusumanegara', 'Yogyakarta'],
	['Jl. Parangtritis Km 4', 'Bantul'],
	['Kos Putri Melati, Jl. Seturan', 'Sleman'],
	['Jl. Wates Km 6', 'Bantul'],
	['Jl. Godean Km 3', 'Sleman']
];
const MITRA_NAMES = ['Kos Putra Dahlia', 'Penginapan Mawar Indah', 'Klinik Pratama Sehat Ibu', 'Warung Makan Bu Narti', 'Kos Putri Anggrek', 'Salon Dewi Ayu'];

export function makeCustomers(count = 42) {
	const rng = createRng(7);
	return Array.from({ length: count }, (_, i) => {
		const mitra = i % 9 === 4;
		const name = mitra
			? MITRA_NAMES[Math.floor(i / 9) % MITRA_NAMES.length]
			: `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
		const segment = mitra ? 'mitra' : rng.weighted(['umum', 'member'], [6, 4]);
		const [street, city] = rng.pick(AREAS);
		const joined = rng.pastDate(700);
		return {
			id: code(i + 1, 'PLG', 3),
			name,
			phone: `08${rng.pick(['12', '13', '21', '52', '57', '77', '81', '95'])}-${rng.digits(4)}-${rng.digits(4)}`,
			address: street.includes('Blok') ? `${street}${rng.int(1, 9)} No. ${rng.int(1, 28)}, ${city}` : `${street} No. ${rng.int(1, 160)}, ${city}`,
			segment,
			deposit: segment === 'member' ? rng.money(25000, 850000, 5000) : 0,
			joinedAt: joined.toISOString()
		};
	});
}

/* ---------------------------------------------------------------- pesanan */

export const ORDER_STATUSES = ['received', 'washing', 'ironing', 'ready', 'pickedup'];
export const PAY_METHODS = ['cash', 'qris', 'transfer', 'deposit'];
const NOTES = [
	'Noda kopi di kemeja putih',
	'Kancing jas lepas, sudah difoto',
	'Pisahkan pakaian putih',
	'Pewangi lavender',
	'Jangan disetrika, bahan rajut',
	'Ada uang Rp 5.000 di saku, sudah dikembalikan',
	'Lipat untuk dimasukkan ke koper',
	'Sprei dicuci terpisah',
	'',
	'',
	'',
	''
];

/** @param {{ status: string, dueAt: string }} o */
export function isOverdue(o) {
	return ['received', 'washing', 'ironing'].includes(o.status) && new Date(o.dueAt).getTime() < REF_DATE.getTime();
}

export function makeOrders(count = 120) {
	const rng = createRng(23);
	const services = makeServices().filter((s) => s.group !== 'tambahan');
	const customers = makeCustomers();
	return Array.from({ length: count }, (_, i) => {
		const c = rng.pick(customers);
		const s = rng.weighted(services, services.map((x) => (x.group === 'kiloan' ? 6 : x.group === 'ekspres' ? 3 : 1)));
		const age = i * 0.26 + rng.float(0, 0.2);
		const created = new Date(REF_DATE.getTime() - age * DAY);
		const qty = s.unit === 'kg' ? rng.int(2, 18) / 2 : s.unit === 'm2' ? rng.int(2, 8) : rng.int(1, 3);
		const status =
			age < 0.4
				? rng.weighted(['received', 'washing'], [3, 2])
				: age < 1.2
					? rng.weighted(['washing', 'ironing', 'ready'], [2, 3, 2])
					: age < 3
						? rng.weighted(['ironing', 'ready', 'pickedup'], [1, 3, 5])
						: rng.weighted(['ready', 'pickedup'], [1, 14]);
		const hours = s.hours || 48;
		return {
			id: code(count - i + 391, 'LD', 4),
			customerId: c.id,
			customer: c.name,
			phone: c.phone,
			serviceId: s.id,
			service: s.name,
			group: s.group,
			unit: s.unit,
			qty,
			total: Math.round((s.price * qty) / 500) * 500,
			status,
			paid: status === 'pickedup' ? true : rng.bool(0.35),
			payment: c.segment === 'member' && rng.bool(0.6) ? 'deposit' : rng.pick(['cash', 'qris', 'transfer']),
			channel: rng.bool(0.3) ? 'pickup' : 'walkin',
			createdAt: created.toISOString(),
			dueAt: new Date(created.getTime() + hours * HOUR).toISOString(),
			note: rng.pick(NOTES)
		};
	});
}

/* ------------------------------------------------------------ antar jemput */

export const COURIERS = ['Dedi Saputra', 'Slamet Riyadi', 'Agung Prasetyo'];
export const PICKUP_STATUSES = ['scheduled', 'ontheway', 'done', 'failed'];
const PICK_NOTES = ['Titip di satpam', 'Telepon dulu sebelum sampai', 'Pagar hijau, bel rusak', 'Lantai 2, kamar 7', 'Bayar tunai di tempat', 'Ambil di teras', ''];

export function makePickups() {
	const rng = createRng(55);
	const customers = makeCustomers();
	const rows = [];
	const plan = [
		[-1, 12],
		[0, 15],
		[1, 9]
	];
	let n = 1;
	for (const [offset, count] of plan) {
		const key = dayKey(new Date(REF_DATE.getTime() + offset * DAY));
		for (let k = 0; k < count; k++) {
			const c = rng.pick(customers);
			const hour = rng.int(8, 17);
			const status =
				offset < 0
					? rng.weighted(['done', 'failed'], [11, 1])
					: offset > 0
						? 'scheduled'
						: hour < 9
							? 'done'
							: hour < 11
								? rng.weighted(['ontheway', 'done'], [2, 1])
								: 'scheduled';
			rows.push({
				id: code(n++, 'JP', 3),
				date: key,
				hour,
				slot: `${String(hour).padStart(2, '0')}.00-${String(hour + 1).padStart(2, '0')}.00`,
				courier: COURIERS[(k + offset + 3) % 3],
				type: rng.bool(0.55) ? 'pickup' : 'dropoff',
				customer: c.name,
				customerId: c.id,
				address: c.address,
				note: rng.pick(PICK_NOTES),
				status
			});
		}
	}
	return rows;
}

/* ------------------------------------------------------------------- kas */

export const CASH_IN = ['cucian', 'deposit'];
export const CASH_OUT = ['deterjen', 'listrik', 'air', 'gaji', 'bensin', 'servis', 'plastik'];

const OUT_NOTES = {
	deterjen: ['Deterjen cair 20 liter', 'Deterjen bubuk 2 karung', 'Pelembut dan pewangi 10 liter'],
	listrik: ['Token listrik mesin pengering', 'Tagihan listrik bulanan'],
	air: ['Tagihan air', 'Isi tandon air'],
	gaji: ['Gaji mingguan operator setrika', 'Gaji kurir mingguan'],
	bensin: ['Bensin motor antar jemput', 'Bensin dan parkir kurir'],
	servis: ['Servis pompa mesin cuci 2', 'Ganti belt pengering', 'Ganti selang air masuk'],
	plastik: ['Plastik kemasan 5 kg', 'Hanger dan label nota']
};

export function makeCash(count = 64) {
	const rng = createRng(77);
	return Array.from({ length: count }, (_, i) => {
		const isIn = rng.bool(0.5);
		const category = isIn ? rng.weighted(CASH_IN, [8, 2]) : rng.pick(CASH_OUT);
		const amount = isIn
			? category === 'cucian'
				? rng.money(180000, 2400000, 5000)
				: rng.money(100000, 500000, 50000)
			: category === 'listrik'
				? rng.money(450000, 1400000, 5000)
				: category === 'gaji'
					? rng.money(700000, 1500000, 50000)
					: category === 'servis'
						? rng.money(350000, 1200000, 5000)
						: rng.money(40000, 600000, 5000);
		return {
			id: code(count - i, 'KS', 4),
			date: new Date(REF_DATE.getTime() - (i * 0.45 + rng.float(0, 0.3)) * DAY).toISOString(),
			type: isIn ? 'in' : 'out',
			category,
			amount,
			note: isIn ? (category === 'cucian' ? 'Setoran kasir hari itu' : 'Isi ulang deposit member') : rng.pick(OUT_NOTES[/** @type {keyof typeof OUT_NOTES} */ (category)]),
			method: rng.pick(['cash', 'qris', 'transfer'])
		};
	});
}

/** Pemasukan dan pengeluaran harian 28 hari terakhir (indeks 27 = hari referensi). */
export function makeDaily(days = 28) {
	const rng = createRng(101);
	const mult = [0.55, 1.35, 1.0, 0.9, 0.95, 1.1, 1.2]; // Min, Sen, Sel, Rab, Kam, Jum, Sab
	return Array.from({ length: days }, (_, i) => {
		const date = new Date(REF_DATE.getTime() - (days - 1 - i) * DAY);
		const wd = date.getUTCDay();
		let income = 1900000 * mult[wd] * rng.float(0.88, 1.12);
		let expense = 560000 * rng.float(0.7, 1.25);
		let note = '';
		if (i === days - 7) {
			income *= 0.45;
			expense += 980000;
			note = 'servis';
		}
		const nota = Math.max(6, Math.round(income / 62000));
		return {
			date: date.toISOString(),
			weekday: wd,
			income: Math.round(income / 5000) * 5000,
			expense: Math.round(expense / 5000) * 5000,
			nota,
			note
		};
	});
}

/** Peta jam sibuk: baris Senin..Minggu, kolom jam 7..19 (jumlah nota masuk per jam, rata-rata). */
export const BUSY_HOURS = Array.from({ length: 13 }, (_, i) => i + 7);
export function makeBusy() {
	const rng = createRng(909);
	const morning = [14, 6, 5, 5, 6, 10, 4];
	const evening = [5, 6, 6, 6, 9, 8, 11];
	return morning.map((m, d) =>
		BUSY_HOURS.map((h) => {
			const v = m * Math.exp(-(((h - 8.5) / 1.6) ** 2) / 2) + evening[d] * Math.exp(-(((h - 17.5) / 1.6) ** 2) / 2);
			return Math.round(v) + rng.int(0, 2);
		})
	);
}

/** Ringkasan pekan untuk laporan naratif. */
export function weeklyReport() {
	const daily = makeDaily();
	const orders = makeOrders();
	const sum = (/** @type {typeof daily} */ arr, /** @type {'income'|'expense'|'nota'} */ k) => arr.reduce((s, d) => s + d[k], 0);
	const week = daily.slice(-7);
	const prev = daily.slice(-14, -7);
	const income = sum(week, 'income');
	const prevIncome = sum(prev, 'income');
	const expense = sum(week, 'expense');
	const peakIdx = daily.reduce((b, d, i) => (d.income > daily[b].income ? i : b), 0);
	const lowIdx = daily.reduce((b, d, i) => (d.income < daily[b].income ? i : b), 0);
	const noteIdx = daily.findIndex((d) => d.note);
	const late = orders.filter(isOverdue);
	const waiting = orders.filter((o) => o.status === 'ready' && new Date(o.createdAt).getTime() < REF_DATE.getTime() - 3 * DAY);
	const kg = orders.filter((o) => o.unit === 'kg' && new Date(o.createdAt).getTime() > REF_DATE.getTime() - 7 * DAY).reduce((s, o) => s + o.qty, 0);
	return {
		daily,
		week,
		income,
		prevIncome,
		delta: prevIncome ? (income - prevIncome) / prevIncome : 0,
		expense,
		profit: income - expense,
		nota: sum(week, 'nota'),
		kg,
		peakIdx,
		lowIdx,
		noteIdx,
		late,
		waiting
	};
}
