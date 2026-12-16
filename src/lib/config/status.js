/** Peta status -> warna Badge. Label diambil dari i18n `status.<kode>`. */
/** @type {Record<string, 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
export const STATUS_TONE = {
	received: 'neutral',
	washing: 'info',
	ironing: 'warning',
	ready: 'success',
	pickedup: 'neutral',
	late: 'danger',
	scheduled: 'neutral',
	ontheway: 'warning',
	done: 'success',
	failed: 'danger',
	in: 'success',
	out: 'danger',
	active: 'success',
	inactive: 'neutral'
};
