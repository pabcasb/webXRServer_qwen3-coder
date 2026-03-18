import { XRManager } from '../xr/XRManager';
import { SceneManager } from '../scene/SceneManager';
import { UIManager } from '../ui/UIManager';
import { CapabilityDetector } from './CapabilityDetector';
import { DeviceProfile } from './DeviceProfile';

export class App {
  private xrManager: XRManager;
  private sceneManager: SceneManager;
  private uiManager: UIManager;
  private capabilityDetector: CapabilityDetector;
  private deviceProfile: DeviceProfile;
  private isXRActive: boolean = false;

  constructor() {
    this.capabilityDetector = new CapabilityDetector();
    this.deviceProfile = new DeviceProfile();
    this.xrManager = new XRManager(this.capabilityDetector, this.deviceProfile);
    this.sceneManager = new SceneManager();
    this.uiManager = new UIManager(this.xrManager, this.sceneManager);
  }

  async init() {
    // Initialize capability detection
    await this.capabilityDetector.detect();
    
    // Update UI with capabilities
    this.uiManager.updateCapabilities(this.capabilityDetector);
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initialize fallback viewer for non-XR devices
    this.sceneManager.initFallbackViewer();
    
    console.log('Application initialized');
  }

  private setupEventListeners() {
    // Enter XR button
    const enterXRBtn = document.getElementById('enter-xr-btn')!;
    enterXRBtn.addEventListener('click', () => this.enterXR());
    
    // Exit XR button
    const exitXRBtn = document.getElementById('exit-xr-btn')!;
    exitXRBtn.addEventListener('click', () => this.exitXR());
    
    // Reset button
    const resetBtn = document.getElementById('reset-btn')!;
    resetBtn.addEventListener('click', () => this.resetScene());
    
    // Clear button
    const clearBtn = document.getElementById('clear-btn')!;
    clearBtn.addEventListener('click', () => this.clearObjects());
  }

  async enterXR() {
    try {
      this.showLoading(true);
      
      // Start XR session
      await this.xrManager.startSession();
      
      // Hide start screen and show XR screen
      document.getElementById('start-screen')!.classList.add('hidden');
      document.getElementById('xr-screen')!.classList.remove('hidden');
      
      // Initialize scene in XR mode
      this.sceneManager.initXRScene();
      
      // Update UI with XR status
      this.uiManager.updateXRStatus('XR Session Active');
      
      this.isXRActive = true;
    } catch (error) {
      console.error('Failed to enter XR:', error);
      this.uiManager.updateXRStatus('Failed to start XR session');
      this.showLoading(false);
    }
  }

  exitXR() {
    if (!this.isXRActive) return;
    
    try {
      this.xrManager.endSession();
      
      // Show start screen
      document.getElementById('xr-screen')!.classList.add('hidden');
      document.getElementById('start-screen')!.classList.remove('hidden');
      
      // Reset scene
      this.sceneManager.resetScene();
      
      this.uiManager.updateXRStatus('XR Session Ended');
      this.isXRActive = false;
    } catch (error) {
      console.error('Error exiting XR:', error);
    }
  }

  resetScene() {
    if (this.isXRActive) {
      this.xrManager.resetScene();
    } else {
      this.sceneManager.resetScene();
    }
    this.uiManager.updateAnchorCount(0);
    this.uiManager.updatePlaneCount(0);
  }

  clearObjects() {
    if (this.isXRActive) {
      this.xrManager.clearObjects();
    } else {
      this.sceneManager.clearObjects();
    }
  }

  private showLoading(show: boolean) {
    const overlay = document.getElementById('loading-overlay')!;
    if (show) {
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
    }
  }

  // Update method for animation loop
  update() {
    if (this.isXRActive) {
      this.xrManager.update();
    } else {
      this.sceneManager.update();
    }
  }
}