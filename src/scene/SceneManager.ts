import * as THREE from 'three';
import { FallbackViewer } from './FallbackViewer';

export class SceneManager {
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private fallbackViewer: FallbackViewer | null = null;
  
  // Objects in the scene
  private sceneObjects: THREE.Object3D[] = [];
  private groundPlane: THREE.Mesh | null = null;
  
  // Camera controls
  private orbitControls: any = null;
  
  constructor() {
    this.initScene();
  }

  private initScene() {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    
    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75, 
      window.innerWidth / window.innerHeight, 
      0.1, 
      1000
    );
    this.camera.position.z = 5;
    
    // Create renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    this.scene.add(directionalLight);
    
    // Create ground plane
    this.createGroundPlane();
  }

  private createGroundPlane() {
    const planeGeometry = new THREE.PlaneGeometry(10, 10);
    const planeMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x444444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5
    });
    
    this.groundPlane = new THREE.Mesh(planeGeometry, planeMaterial);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = -1;
    this.groundPlane.receiveShadow = true;
    
    // Add ground to scene
    if (this.scene) {
      this.scene.add(this.groundPlane);
      this.sceneObjects.push(this.groundPlane);
    }
  }

  initXRScene() {
    // Initialize XR scene
    if (this.scene) {
      // Clear existing objects but keep ground plane for fallback
      this.clearObjects();
      
      // Add demo objects
      this.addDemoObjects();
    }
  }

  initFallbackViewer() {
    // Initialize the fallback viewer
    this.fallbackViewer = new FallbackViewer(this.scene, this.camera, this.renderer);
    this.fallbackViewer.init();
  }

  addDemoObjects() {
    // Add test objects
    const cubeGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const cubeMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    cube.position.set(-1, 0, 0);
    cube.castShadow = true;
    
    if (this.scene) {
      this.scene.add(cube);
      this.sceneObjects.push(cube);
    }
    
    // Add cylinder
    const cylinderGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 32);
    const cylinderMaterial = new THREE.MeshPhongMaterial({ color: 0x00ff00 });
    const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
    cylinder.position.set(1, 0, 0);
    cylinder.castShadow = true;
    
    if (this.scene) {
      this.scene.add(cylinder);
      this.sceneObjects.push(cylinder);
    }
    
    // Add marker
    const markerGeometry = new THREE.SphereGeometry(0.2, 32, 32);
    const markerMaterial = new THREE.MeshPhongMaterial({ color: 0x0000ff });
    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.position.set(0, 0.5, 0);
    marker.castShadow = true;
    
    if (this.scene) {
      this.scene.add(marker);
      this.sceneObjects.push(marker);
    }
  }

  render(renderer: THREE.WebGLRenderer, frame?: XRFrame) {
    if (this.scene && this.camera) {
      // Render the scene
      renderer.render(this.scene, this.camera);
    } else if (this.fallbackViewer) {
      // Render fallback viewer
      this.fallbackViewer.render();
    }
  }

  update() {
    // Update scene objects (e.g., animation)
    this.sceneObjects.forEach(object => {
      object.rotation.x += 0.01;
      object.rotation.y += 0.01;
    });
  }

  resetScene() {
    // Clear all scene objects except ground plane
    this.clearObjects();
    
    // Re-add demo objects
    this.addDemoObjects();
  }

  clearObjects() {
    if (!this.scene) return;
    
    // Remove all objects except ground plane
    this.sceneObjects.forEach(object => {
      if (this.scene && object !== this.groundPlane) {
        this.scene.remove(object);
      }
    });
    
    // Clear object list
    this.sceneObjects = this.groundPlane ? [this.groundPlane] : [];
  }

  // Getters
  getScene(): THREE.Scene | null {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera | null {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer | null {
    return this.renderer;
  }

  // Add object to scene
  addToScene(object: THREE.Object3D) {
    if (this.scene) {
      this.scene.add(object);
      this.sceneObjects.push(object);
    }
  }

  // Remove object from scene
  removeFromScene(object: THREE.Object3D) {
    if (this.scene) {
      this.scene.remove(object);
      const index = this.sceneObjects.indexOf(object);
      if (index > -1) {
        this.sceneObjects.splice(index, 1);
      }
    }
  }
}