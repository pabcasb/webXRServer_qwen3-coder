import * as THREE from 'three';

export class FallbackViewer {
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private controls: any = null;
  
  constructor(scene: THREE.Scene | null, camera: THREE.PerspectiveCamera | null, renderer: THREE.WebGLRenderer | null) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
  }

  init() {
    if (!this.camera || !this.renderer) return;
    
    // Set up camera position for fallback viewer
    this.camera.position.set(0, 0, 5);
    
    // Add orbit controls for desktop fallback
    if (typeof THREE !== 'undefined' && THREE.OrbitControls) {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
    }
    
    // Add event listeners for resize
    window.addEventListener('resize', () => this.onWindowResize(), false);
  }

  private onWindowResize() {
    if (this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  render() {
    if (this.controls) {
      this.controls.update();
    }
    
    // Render scene
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  destroy() {
    // Clean up controls and event listeners
    if (this.controls) {
      this.controls.dispose();
    }
    
    window.removeEventListener('resize', this.onWindowResize);
    
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}