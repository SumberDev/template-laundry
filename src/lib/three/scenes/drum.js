/**
 * Spesimen 3D: mesin cuci depan (badan, cincin pintu, drum, pakaian lembut, gelembung sabun).
 * Idle: drum berputar pelan. Saat kursor berada di atas bingkai: drum berputar lebih cepat dan badan mengikuti kursor.
 * Hanya file di folder ini yang boleh mengimpor 'three' (supaya Three.js tetap di chunk lazy).
 * Geometri ringan (di bawah 8k segitiga), tanpa shadow map.
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Group,
	Mesh,
	Shape,
	Path,
	ExtrudeGeometry,
	CylinderGeometry,
	TorusGeometry,
	CircleGeometry,
	PlaneGeometry,
	SphereGeometry,
	BoxGeometry,
	MeshStandardMaterial,
	MeshBasicMaterial,
	AmbientLight,
	DirectionalLight,
	HemisphereLight,
	DoubleSide,
	Color
} from 'three';

/** Warna badan: di mode gelap dinaikkan supaya tetap terbaca di atas bingkai gelap. @param {number} c */
const cabinetColor = (c) => {
	const lum = (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
	return lum < 0.45 ? 0x587a74 : c;
};

const W = 3.4;
const H = 4;
const D = 2.2;
const R = 0.34;
const HOLE_Y = -0.3;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const camera = new PerspectiveCamera(32, width / Math.max(1, height), 0.1, 100);

	const root = new Group();
	scene.add(root);

	const mCabinet = new MeshStandardMaterial({ color: cabinetColor(colors.surface), roughness: 0.55, metalness: 0.05 });
	const mPrimary = new MeshStandardMaterial({ color: colors.primary, roughness: 0.45, metalness: 0.05 });
	const mAccent = new MeshStandardMaterial({ color: colors.accent, roughness: 0.35, metalness: 0.1 });
	const mMetal = new MeshStandardMaterial({ color: 0xb9c4c2, roughness: 0.32, metalness: 0.7, side: DoubleSide });
	const mDark = new MeshStandardMaterial({ color: 0x1f3b3a, roughness: 0.8, metalness: 0.1 });
	const mGlass = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false });
	const mSand = new MeshStandardMaterial({ color: 0xf2dcc0, roughness: 0.9, side: DoubleSide });
	const mWhite = new MeshStandardMaterial({ color: 0xfaf6f0, roughness: 0.9, side: DoubleSide });
	const mClothP = new MeshStandardMaterial({ color: colors.primary, roughness: 0.9, side: DoubleSide });
	const mClothA = new MeshStandardMaterial({ color: colors.accent, roughness: 0.9, side: DoubleSide });
	const mBubble = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38, depthWrite: false });
	const mShadow = new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14, depthWrite: false });

	// Badan: persegi membulat dengan lubang bulat untuk pintu.
	const shape = new Shape();
	const x0 = -W / 2;
	const x1 = W / 2;
	const y0 = -H / 2;
	const y1 = H / 2;
	shape.moveTo(x0 + R, y0);
	shape.lineTo(x1 - R, y0);
	shape.quadraticCurveTo(x1, y0, x1, y0 + R);
	shape.lineTo(x1, y1 - R);
	shape.quadraticCurveTo(x1, y1, x1 - R, y1);
	shape.lineTo(x0 + R, y1);
	shape.quadraticCurveTo(x0, y1, x0, y1 - R);
	shape.lineTo(x0, y0 + R);
	shape.quadraticCurveTo(x0, y0, x0 + R, y0);
	const hole = new Path();
	hole.absarc(0, HOLE_Y, 1.14, 0, Math.PI * 2, true);
	shape.holes.push(hole);
	const body = new Mesh(
		new ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 28 }),
		mCabinet
	);
	body.position.z = -D / 2;
	root.add(body);

	// Panel kontrol.
	const dial = new Mesh(new CylinderGeometry(0.2, 0.2, 0.1, 28), mPrimary);
	dial.rotation.x = Math.PI / 2;
	dial.position.set(-0.95, 1.42, D / 2 + 0.1);
	root.add(dial);
	const display = new Mesh(new BoxGeometry(1.0, 0.26, 0.04), mDark);
	display.position.set(0.55, 1.42, D / 2 + 0.07);
	root.add(display);
	const led = new Mesh(new BoxGeometry(0.18, 0.08, 0.02), mAccent);
	led.position.set(0.3, 1.42, D / 2 + 0.1);
	root.add(led);
	const slot = new Mesh(new BoxGeometry(0.5, 0.07, 0.03), mAccent);
	slot.position.set(-0.1, 1.05, D / 2 + 0.07);
	root.add(slot);

	// Cincin pintu + kaca.
	const ring = new Mesh(new TorusGeometry(1.2, 0.14, 20, 72), mAccent);
	ring.position.set(0, HOLE_Y, D / 2 + 0.03);
	root.add(ring);
	const glass = new Mesh(new CircleGeometry(1.14, 48), mGlass);
	glass.position.set(0, HOLE_Y, D / 2 - 0.1);
	root.add(glass);

	// Drum + isi.
	const drumHolder = new Group();
	drumHolder.position.set(0, HOLE_Y, 0);
	root.add(drumHolder);
	const back = new Mesh(new CircleGeometry(1.1, 40), mDark);
	back.position.z = -0.95;
	drumHolder.add(back);
	const drum = new Group();
	drumHolder.add(drum);
	const shell = new Mesh(new CylinderGeometry(1.08, 1.08, 1.9, 48, 1, true), mMetal);
	shell.rotation.x = Math.PI / 2;
	drum.add(shell);
	for (let i = 0; i < 3; i++) {
		const a = (i / 3) * Math.PI * 2;
		const p = new Mesh(new BoxGeometry(0.14, 0.26, 1.8), mMetal);
		p.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
		p.rotation.z = a;
		drum.add(p);
	}

	const clothGeo = new PlaneGeometry(0.78, 0.56, 9, 6);
	const pos = clothGeo.attributes.position;
	for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 4) * 0.1 + Math.cos(pos.getY(i) * 5) * 0.05);
	clothGeo.computeVertexNormals();
	const clothMats = [mClothP, mSand, mClothA, mWhite, mClothP, mSand];
	/** @type {{ mesh: Mesh, r: number, phase: number, z: number, spin: number }[]} */
	const clothes = clothMats.map((m, i) => {
		const mesh = new Mesh(clothGeo, m);
		drum.add(mesh);
		return { mesh, r: 0.5 + (i % 3) * 0.14, phase: i * 1.05, z: -0.55 + (i % 4) * 0.36, spin: 0.6 + i * 0.13 };
	});

	// Gelembung sabun naik pelan di depan badan.
	const bubbleGeo = new SphereGeometry(1, 18, 12);
	/** @type {{ mesh: Mesh, x: number, speed: number, phase: number, size: number }[]} */
	const bubbles = [];
	const seeds = [
		[2.25, 0.07, 0.15, 0.12],
		[2.05, 0.05, 0.62, 0.2],
		[2.45, 0.06, 0.33, 0.09],
		[-2.2, 0.055, 0.8, 0.15],
		[-2.45, 0.07, 0.4, 0.1],
		[-2.0, 0.045, 0.05, 0.07],
		[1.75, 0.06, 0.9, 0.08]
	];
	for (const [x, speed, phase, size] of seeds) {
		const mesh = new Mesh(bubbleGeo, mBubble);
		mesh.scale.setScalar(size);
		root.add(mesh);
		bubbles.push({ mesh, x, speed, phase, size });
	}

	// Bayangan alas.
	const floor = new Mesh(new CircleGeometry(1, 40), mShadow);
	floor.rotation.x = -Math.PI / 2;
	floor.scale.set(2.3, 0.55, 1);
	floor.position.set(0, -H / 2 - 0.02, 0.1);
	scene.add(floor);

	scene.add(new AmbientLight(0xffffff, 1.15));
	scene.add(new HemisphereLight(0xffffff, 0xd9c8b0, 0.9));
	const key = new DirectionalLight(0xffffff, 2.4);
	key.position.set(3, 4.5, 6);
	scene.add(key);
	const fill = new DirectionalLight(0xfff0e0, 0.9);
	fill.position.set(-4, 1, 3);
	scene.add(fill);

	let px = 0;
	let py = 0;
	let hoverTarget = 0;
	let hover = 0;
	let yaw = 0;
	let drumAngle = 0;
	let last = 0;

	/** @param {number} w @param {number} h */
	function fit(w, h) {
		const aspect = w / Math.max(1, h);
		camera.aspect = aspect;
		const vFov = (camera.fov * Math.PI) / 180;
		const needH = 5.5;
		const needW = 5.6;
		const dist = Math.max(needH / 2 / Math.tan(vFov / 2), needW / 2 / (Math.tan(vFov / 2) * aspect));
		camera.position.set(0, 0.25, dist);
		camera.lookAt(0, 0, 0);
		camera.updateProjectionMatrix();
	}
	fit(width, height);

	return {
		/** @param {number} t detik */
		render(t) {
			const dt = Math.min(0.1, Math.max(0, t - last));
			last = t;
			hover += (hoverTarget - hover) * Math.min(1, dt * 4);
			drumAngle += dt * (0.5 + hover * 3.2);
			const targetYaw = hoverTarget ? px * 0.55 : Math.sin(t * 0.35) * 0.28;
			yaw += (targetYaw - yaw) * Math.min(1, dt * 3.5);
			root.rotation.y = yaw;
			root.rotation.x = hoverTarget ? py * 0.12 : 0;

			drum.rotation.z = -drumAngle;
			for (const c of clothes) {
				const a = c.phase + drumAngle * 0.55;
				c.mesh.position.set(Math.cos(a) * c.r, Math.sin(a) * c.r * 0.9 - 0.12, c.z);
				c.mesh.rotation.set(Math.sin(a) * 0.6, Math.cos(a + c.phase) * 0.5, a * c.spin);
			}
			for (const b of bubbles) {
				const k = (t * b.speed + b.phase) % 1;
				b.mesh.position.set(b.x + Math.sin(t * 0.9 + b.phase * 9) * 0.14, -2 + k * 4.6, 1.5);
				b.mesh.scale.setScalar(b.size * (0.7 + 0.3 * Math.sin(k * Math.PI)));
			}
			renderer.render(scene, camera);
		},
		/** @param {number} w @param {number} h */
		resize(w, h) {
			renderer.setSize(w, h, false);
			fit(w, h);
		},
		/** @param {Record<string, number>} c */
		setColors(c) {
			mCabinet.color = new Color(cabinetColor(c.surface));
			mPrimary.color = new Color(c.primary);
			mClothP.color = new Color(c.primary);
			mAccent.color = new Color(c.accent);
			mClothA.color = new Color(c.accent);
		},
		/** Dipanggil wrapper dengan koordinat kursor -1..1 relatif ke bingkai (di luar bingkai: lebih dari 1). */
		pointer(x, y) {
			px = Math.max(-1, Math.min(1, x));
			py = Math.max(-1, Math.min(1, y));
			hoverTarget = Math.abs(x) <= 1 && Math.abs(y) <= 1 ? 1 : 0;
		},
		dispose() {
			scene.traverse((obj) => {
				const m = /** @type {any} */ (obj);
				m.geometry?.dispose?.();
			});
			for (const m of [mCabinet, mPrimary, mAccent, mMetal, mDark, mGlass, mSand, mWhite, mClothP, mClothA, mBubble, mShadow]) m.dispose();
			renderer.dispose();
		}
	};
}
