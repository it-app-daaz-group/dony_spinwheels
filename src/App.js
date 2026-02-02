import * as THREE from 'three';
import { Wheel } from './Wheel.js';

export class App {
    constructor() {
        this.container = document.getElementById('game-container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.wheel = null;
        
        this.init();
    }

    init() {
        // 1. Setup Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);

        // 2. Setup Camera
        const aspect = window.innerWidth / window.innerHeight;
        // Kamera perspektif
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
        // Posisi kamera tegak lurus dari depan
        this.camera.position.set(0, 0, 16);
        this.camera.lookAt(0, 0, 0);

        // 3. Setup Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);

        // 4. Pencahayaan
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 7);
        this.scene.add(dirLight);

        // 5. Tambahkan Roda
        this.wheel = new Wheel(this.scene);

        // 6. Event Listeners
        window.addEventListener('resize', this.onWindowResize.bind(this));
        
        // Loop animasi
        this.animate();
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    spin() {
        if (this.wheel && !this.wheel.isSpinning) {
            this.wheel.spin();
            return true;
        }
        return false;
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));

        // Update logika roda
        if (this.wheel) {
            const winner = this.wheel.update();
            if (winner) {
                // Trigger event custom atau callback saat selesai
                const event = new CustomEvent('spin-finished', { detail: winner });
                window.dispatchEvent(event);
            }
        }

        this.renderer.render(this.scene, this.camera);
    }
}
