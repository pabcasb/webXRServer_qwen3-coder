import * as THREE from 'three';
import { CapabilityDetector } from '../core/CapabilityDetector';
import { DeviceProfile } from '../core/DeviceProfile';
import { PlaneManager } from './PlaneManager';
import { AnchorManager } from './AnchorManager';
import { InputManager } from './InputManager';
import { SceneManager } from '../scene/SceneManager';

export class XRManager {
  private capabilityDetector: CapabilityDetector;
  private deviceProfile: DeviceProfile;
  private sceneManager: SceneManager;
  
  // XR session and related objects
  private xrSession: XRSession | null = null;
  private xrFrame: XRFrame | null = null;
  
  // Managers
  private planeManager: PlaneManager;
  private anchorManager: AnchorManager;
  private inputManager: InputManager;
  
  // State
  private isSessionActive: boolean = false;
  private isXRActive: boolean = false;
  
  // DOM elements
  private xrCanvas: HTMLCanvasElement | null = null;
  private xrRenderer: THREE.WebGLRenderer | null = null;
  
  constructor(capabilityDetector: CapabilityDetector, deviceProfile: DeviceProfile) {
    this.capabilityDetector = capabilityDetector;
    this.deviceProfile = deviceProfile;
    this.planeManager = new PlaneManager(this);
    this.anchorManager = new AnchorManager(this);
    this.inputManager = new InputManager(this);
    this.sceneManager = new SceneManager();
  }

  async startSession() {
    if (!this.capabilityDetector.webXRSupported) {
      throw new Error('WebXR not supported');
    }

    // Create canvas
    this.xrCanvas = document.createElement('canvas');
    this.xrCanvas.id = 'xr-canvas';
    document.body.appendChild(this.xrCanvas);
    
    // Create renderer
    this.xrRenderer = new THREE.WebGLRenderer({ 
      canvas: this.xrCanvas,
      antialias: true,
      alpha: true
    });
    this.xrRenderer.setSize(window.innerWidth, window.innerHeight);
    this.xrRenderer.setPixelRatio(window.devicePixelRatio);
    
    // Determine session mode
    let sessionMode: XRSessionMode = 'immersive-ar';
    if (!this.capabilityDetector.immersiveARSupported) {
      console.warn('immersive-ar not supported, falling back to immersive-vr');
      sessionMode = 'immersive-vr';
    }
    
    // Set up session options
    const sessionOptions: XRSessionInit = {
      requiredFeatures: [],
      optionalFeatures: []
    };
    
    // Add required features
    if (this.capabilityDetector.localFloorSupported) {
      sessionOptions.requiredFeatures.push('local-floor');
    }
    
    // Add optional features conditionally
    if (this.capabilityDetector.hitTestSupported) {
      sessionOptions.optionalFeatures.push('hit-test');
      this.inputManager.enableHitTest();
    }
    
    if (this.capabilityDetector.planeDetectionSupported) {
      sessionOptions.optionalFeatures.push('plane-detection');
      this.planeManager.enablePlaneDetection();
    }
    
    if (this.capabilityDetector.anchorsSupported) {
      sessionOptions.optionalFeatures.push('anchors');
      this.anchorManager.enableAnchors();
    }
    
    if (this.capabilityDetector.passthroughSupported) {
      sessionOptions.optionalFeatures.push('passthrough');
    }
    
    try {
      // Request session
      this.xrSession = await navigator.xr.requestSession(sessionMode, sessionOptions);
      
      // Set up session
      this.setupSession();
      
      // Start animation loop
      this.xrSession.requestAnimationFrame((time, frame) => {
        this.renderFrame(time, frame);
      });
      
      this.isSessionActive = true;
      this.isXRActive = true;
      
      return this.xrSession;
    } catch (error) {
      console.error('Failed to start XR session:', error);
      throw error;
    }
  }

  private setupSession() {
    if (!this.xrSession) return;
    
    // Set up renderer
    if (this.xrRenderer) {
      this.xrRenderer.setPixelRatio(window.devicePixelRatio);
      this.xrRenderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    // Set up plane manager
    if (this.capabilityDetector.planeDetectionSupported) {
      this.planeManager.initializeSession(this.xrSession);
    }
    
    // Set up anchor manager
    if (this.capabilityDetector.anchorsSupported) {
      this.anchorManager.initializeSession(this.xrSession);
    }
    
    // Set up input manager
    this.inputManager.initializeSession(this.xrSession);
    
    // Set up session event handlers
    this.xrSession.addEventListener('end', () => {
      this.endSession();
    });
  }

  private renderFrame(time: DOMHighResTimeStamp, frame: XRFrame) {
    if (!this.isSessionActive || !this.xrSession) return;
    
    this.xrFrame = frame;
    
    // Update plane manager
    if (this.planeManager.isEnabled()) {
      this.planeManager.update(frame);
    }
    
    // Update anchor manager
    if (this.anchorManager.isEnabled()) {
      this.anchorManager.update(frame);
    }
    
    // Update input manager
    this.inputManager.update(frame);
    
    // Render scene
    this.render();
    
    // Continue animation loop
    this.xrSession.requestAnimationFrame((time, frame) => {
      this.renderFrame(time, frame);
    });
  }

  private render() {
    if (!this.isSessionActive || !this.xrRenderer) return;
    
    // Update renderer
    if (this.xrFrame) {
      // Get the viewer pose
      const pose = this.xrFrame.getViewerPose();
      
      if (pose) {
        // Render each viewport in the pose
        for (let i = 0; i < pose.views.length; i++) {
          const view = pose.views[i];
          const viewport = this.xrSession!.renderState.baseLayer.getViewport(view);
          
          // Update renderer's viewport
          this.xrRenderer.setViewport(
            viewport.x,
            viewport.y,
            viewport.width,
            viewport.height
          );
          
          // Set camera projection matrix
          if (this.sceneManager && this.sceneManager.getCamera()) {
            this.sceneManager.getCamera().projectionMatrix.fromArray(view.projectionMatrix);
          }
          
          // Render scene in correct view
          this.sceneManager.render(this.xrRenderer, this.xrFrame);
        }
      }
    }
  }

  endSession() {
    if (!this.xrSession) return;
    
    // Clean up managers
    if (this.planeManager) {
      this.planeManager.cleanup();
    }
    
    if (this.anchorManager) {
      this.anchorManager.cleanup();
    }
    
    if (this.inputManager) {
      this.inputManager.cleanup();
    }
    
    // End session
    try {
      this.xrSession.end();
    } catch (error) {
      console.error('Error ending XR session:', error);
    }
    
    // Clean up resources
    if (this.xrRenderer) {
      this.xrRenderer.dispose();
    }
    
    // Remove canvas
    if (this.xrCanvas && this.xrCanvas.parentNode) {
      this.xrCanvas.parentNode.removeChild(this.xrCanvas);
    }
    
    this.isSessionActive = false;
    this.isXRActive = false;
    this.xrSession = null;
    this.xrFrame = null;
    this.xrRenderer = null;
  }

  update() {
    // Update managers during animation loop
    if (this.planeManager.isEnabled()) {
      this.planeManager.update(this.xrFrame);
    }
    
    if (this.anchorManager.isEnabled()) {
      this.anchorManager.update(this.xrFrame);
    }
  }

  resetScene() {
    // Reset managers
    if (this.planeManager.isEnabled()) {
      this.planeManager.reset();
    }
    
    if (this.anchorManager.isEnabled()) {
      this.anchorManager.reset();
    }
  }

  clearObjects() {
    this.sceneManager.clearObjects();
  }

  // Getters for managers
  getPlaneManager(): PlaneManager {
    return this.planeManager;
  }

  getAnchorManager(): AnchorManager {
    return this.anchorManager;
  }

  getInputManager(): InputManager {
    return this.inputManager;
  }

  // Getters for session state
  isSessionActive(): boolean {
    return this.isSessionActive;
  }

  isXRActive(): boolean {
    return this.isXRActive;
  }

  getXRSession(): XRSession | null {
    return this.xrSession;
  }

  getXRFrame(): XRFrame | null {
    return this.xrFrame;
  }

  getXRRenderer(): THREE.WebGLRenderer | null {
    return this.xrRenderer;
  }
}