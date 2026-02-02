import * as THREE from 'three';

export class Wheel {
    constructor(scene) {
        this.scene = scene;
        this.names = [
            "Dedi", "Dony", "Santoso", 
            "Arnin", "Rudi", "Made", 
            "Bambang", "Hery", "Teddy"
        ];
        this.colors = [
            '#FF5733', '#33FF57', '#3357FF', 
            '#FF33A1', '#FFC300', '#DAF7A6', 
            '#581845', '#900C3F', '#C70039'
        ];
        
        this.wheelGroup = new THREE.Group();
        this.isSpinning = false;
        this.velocity = 0;
        this.friction = 0.985; // Perlambatan
        this.minVelocity = 0.002;
        
        // Setup awal
        this.createWheel();
        this.createPointer();
        this.scene.add(this.wheelGroup);
    }

    createWheel() {
        // Kita menggunakan CanvasTexture untuk menggambar roda dan teks
        // Ini lebih mudah daripada membuat geometri teks 3D yang berat
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const size = 1024; // Resolusi tekstur
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size / 2 - 10;
        
        canvas.width = size;
        canvas.height = size;

        const segmentAngle = (Math.PI * 2) / this.names.length;

        this.names.forEach((name, i) => {
            const startAngle = i * segmentAngle;
            const endAngle = (i + 1) * segmentAngle;

            // Gambar Segmen (Pizza slice)
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fillStyle = this.colors[i % this.colors.length];
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();

            // Gambar Teks
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(startAngle + segmentAngle / 2);
            ctx.textAlign = "right";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 60px Arial";
            ctx.fillText(name, radius - 50, 20);
            ctx.restore();
        });

        // Buat Texture dari Canvas
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        // Buat Mesh Roda
        const geometry = new THREE.CylinderGeometry(5, 5, 0.5, 32);
        // Putar cylinder agar menghadap ke atas (seperti meja)
        // Material: Atas (texture), Samping (putih), Bawah (putih)
        const materials = [
            new THREE.MeshStandardMaterial({ color: 0xeeeeee }), // Samping
            new THREE.MeshStandardMaterial({ map: texture }),    // Atas (muka roda)
            new THREE.MeshStandardMaterial({ color: 0xeeeeee })  // Bawah
        ];

        this.mesh = new THREE.Mesh(geometry, materials);
        this.mesh.rotation.x = -Math.PI / 2; // Biar mendatar tapi texture menghadap kamera nanti
        // Sesuaikan rotasi cylinder default three.js
        this.mesh.rotation.y = -Math.PI / 2; 

        // Kita putar mesh ini di sumbu Z lokal nanti, tapi karena sudah di rotate X, 
        // sumbu rotasi "spin" sebenarnya adalah sumbu Y cylinder (tengah).
        
        // Tambahkan pinggiran/bezel
        const bezelGeo = new THREE.TorusGeometry(5.1, 0.2, 16, 100);
        const bezelMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.8, roughness: 0.2 });
        const bezel = new THREE.Mesh(bezelGeo, bezelMat);
        bezel.rotation.x = -Math.PI / 2;

        this.wheelGroup.add(this.mesh);
        this.wheelGroup.add(bezel);
    }

    createPointer() {
        // Penunjuk statis di bagian atas (arah jam 12 / atau kanan tergantung kamera)
        // Kita taruh di kanan (arah jam 3) sebagai penunjuk, karena 0 radian di canvas biasanya di kanan
        
        const geometry = new THREE.ConeGeometry(0.5, 1.5, 4);
        const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        this.pointer = new THREE.Mesh(geometry, material);
        
        // Posisi di tepi kanan roda
        this.pointer.position.set(5.5, 0, 0); 
        this.pointer.rotation.z = Math.PI / 2; // Menunjuk ke kiri (ke arah pusat roda)
        
        // Pointer tidak ikut berputar dengan roda, jadi add ke scene langsung atau parent group
        this.scene.add(this.pointer);
    }

    spin() {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        // Kecepatan awal acak (cukup kencang)
        this.velocity = 0.5 + Math.random() * 0.5; 
    }

    update() {
        if (!this.isSpinning) return null;

        // Rotasi roda (Sumbu Y cylinder karena local space)
        this.mesh.rotateY(-this.velocity); // Minus agar berlawanan arah jarum jam (atau sesuaikan)

        // Kurangi kecepatan (Fisika sederhana)
        this.velocity *= this.friction;

        // Jika berhenti
        if (this.velocity < this.minVelocity) {
            this.velocity = 0;
            this.isSpinning = false;
            return this.getWinner();
        }

        return null;
    }

    getWinner() {
        // Hitung sudut saat ini
        // Three.js rotasi dalam radian. Kita perlu normalisasi ke 0 - 2PI
        let currentRotation = this.mesh.rotation.y % (Math.PI * 2);
        if (currentRotation < 0) currentRotation += Math.PI * 2;

        // Karena pointer ada di posisi 0 (kanan/timur) pada lingkaran trigonometri
        // Dan kita memutar tekstur...
        // Kita perlu menghitung segmen mana yang menyentuh pointer.
        
        const segmentAngle = (Math.PI * 2) / this.names.length;
        
        // Kalkulasi index
        // Karena putaran berlawanan, index bergerak maju.
        const index = Math.floor(currentRotation / segmentAngle);
        
        return this.names[index];
    }
}
