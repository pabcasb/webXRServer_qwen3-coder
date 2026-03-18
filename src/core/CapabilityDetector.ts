export class CapabilityDetector {
  // Device capability flags
  public webXRSupported: boolean = false;
  public immersiveARSupported: boolean = false;
  public hitTestSupported: boolean = false;
  public planeDetectionSupported: boolean = false;
  public anchorsSupported: boolean = false;
  public passthroughSupported: boolean = false;
  public localFloorSupported: boolean = false;
  
  // Device type detection
  public deviceType: 'quest' | 'mobile' | 'tablet' | 'desktop' = 'desktop';
  
  // Detected capabilities object
  public capabilities: any = {};

  async detect() {
    // Check for XR support
    this.webXRSupported = navigator.xr !== undefined;
    
    if (!this.webXRSupported) {
      return;
    }

    // Check for immersive-ar support
    try {
      this.immersiveARSupported = await navigator.xr.isSessionSupported('immersive-ar');
    } catch (error) {
      console.warn('Failed to check immersive-ar support:', error);
    }

    // Check for hit-test support
    try {
      this.hitTestSupported = await navigator.xr.isSessionSupported('immersive-ar', {
        requiredFeatures: ['hit-test']
      });
    } catch (error) {
      console.warn('Failed to check hit-test support:', error);
    }

    // Check for plane detection
    try {
      this.planeDetectionSupported = await navigator.xr.isSessionSupported('immersive-ar', {
        requiredFeatures: ['plane-detection']
      });
    } catch (error) {
      console.warn('Failed to check plane-detection support:', error);
    }

    // Check for anchors support
    try {
      this.anchorsSupported = await navigator.xr.isSessionSupported('immersive-ar', {
        requiredFeatures: ['anchors']
      });
    } catch (error) {
      console.warn('Failed to check anchors support:', error);
    }

    // Check for passthrough support
    try {
      this.passthroughSupported = await navigator.xr.isSessionSupported('immersive-ar', {
        requiredFeatures: ['passthrough']
      });
    } catch (error) {
      console.warn('Failed to check passthrough support:', error);
    }

    // Check for local floor support
    try {
      this.localFloorSupported = await navigator.xr.isSessionSupported('immersive-ar', {
        requiredFeatures: ['local-floor']
      });
    } catch (error) {
      console.warn('Failed to check local-floor support:', error);
    }

    // Detect device type
    this.detectDeviceType();

    // Update capabilities object
    this.capabilities = {
      webXRSupported: this.webXRSupported,
      immersiveARSupported: this.immersiveARSupported,
      hitTestSupported: this.hitTestSupported,
      planeDetectionSupported: this.planeDetectionSupported,
      anchorsSupported: this.anchorsSupported,
      passthroughSupported: this.passthroughSupported,
      localFloorSupported: this.localFloorSupported,
      deviceType: this.deviceType
    };
  }

  private detectDeviceType() {
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    
    // Check for Quest 2/3
    if (/oculus|quest/gi.test(userAgent)) {
      this.deviceType = 'quest';
      return;
    }
    
    // Check for mobile devices
    if (/android|webos|iphone|ipod|blackberry|iemobile|opera mini|Mobile/gi.test(userAgent)) {
      this.deviceType = 'mobile';
      return;
    }
    
    // Check for tablets
    if (/tablet|ipad|android(?!.*mobile)/gi.test(userAgent)) {
      this.deviceType = 'tablet';
      return;
    }
    
    // Default to desktop
    this.deviceType = 'desktop';
  }

  public getCapabilities(): any {
    return this.capabilities;
  }

  public supportsAllFeatures(): boolean {
    return this.immersiveARSupported && 
           this.hitTestSupported && 
           this.planeDetectionSupported && 
           this.anchorsSupported;
  }
}