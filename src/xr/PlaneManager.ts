import { XRManager } from './XRManager';

export class PlaneManager {
  private xrManager: XRManager;
  private xrSession: XRSession | null = null;
  private planes: Map<string, XRPlane> = new Map();
  private planeMeshes: Map<string, THREE.Mesh> = new Map();
  private isEnabled: boolean = false;
  
  constructor(xrManager: XRManager) {
    this.xrManager = xrManager;
  }

  enablePlaneDetection() {
    this.isEnabled = true;
  }

  disablePlaneDetection() {
    this.isEnabled = false;
  }

  isEnabled(): boolean {
    return this.isEnabled;
  }

  initializeSession(session: XRSession) {
    this.xrSession = session;
  }

  update(frame: XRFrame) {
    if (!this.isEnabled || !frame || !this.xrSession) return;
    
    // Use the correct method to get plane updates
    // Note: actual implementation may vary depending on browser support
    try {
      const planes = frame.worldTrackingState?.planes;
      
      if (planes) {
        // Update planes
        planes.forEach(plane => {
          if (plane.id) {
            this.planes.set(plane.id, plane);
          }
        });
        
        // Update visualization
        this.updatePlaneVisualization();
      }
    } catch (error) {
      console.warn('Plane update failed:', error);
    }
  }

  private updatePlaneVisualization() {
    // Remove old meshes
    this.planeMeshes.forEach(mesh => {
      if (mesh.parent) {
        mesh.parent.remove(mesh);
      }
    });
    this.planeMeshes.clear();
    
    // Create new meshes for planes
    this.planes.forEach(plane => {
      if (plane.orientation && plane.center) {
        // Use simpler approach for visualization
        const geometry = new THREE.PlaneGeometry(1, 1);
        const material = new THREE.MeshBasicMaterial({
          color: 0x00ff00,
          wireframe: true,
          transparent: true,
          opacity: 0.7
        });
        
        const planeMesh = new THREE.Mesh(geometry, material);
        
        // Position the mesh
        planeMesh.position.fromArray(plane.center || [0, 0, 0]);
        planeMesh.rotation.x = -Math.PI / 2;
        
        // Note: This is a simplified visualization since actual plane positioning
        // depends on specific WebXR implementations
        planeMesh.scale.set(0.5, 0.5, 0.5); // Make smaller for visibility
        
        // Add mesh to scene
        if (this.xrManager.sceneManager) {
          this.xrManager.sceneManager.addToScene(planeMesh);
          this.planeMeshes.set(plane.id, planeMesh);
        }
      }
    });
  }

  cleanup() {
    // Clear planes and meshes
    this.planes.clear();
    this.planeMeshes.forEach(mesh => {
      if (mesh.parent) {
        mesh.parent.remove(mesh);
      }
    });
    this.planeMeshes.clear();
    
    this.xrSession = null;
  }

  reset() {
    this.cleanup();
    this.planes.clear();
    this.planeMeshes.clear();
  }

  getPlaneCount(): number {
    return this.planes.size;
  }
}