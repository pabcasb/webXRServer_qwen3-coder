export class DeviceProfile {
  public deviceType: 'quest' | 'mobile' | 'tablet' | 'desktop' = 'desktop';
  public isQuest: boolean = false;
  public isMobile: boolean = false;
  public isTablet: boolean = false;
  public isDesktop: boolean = true;
  
  public deviceInfo: any = {};
  public screenInfo: any = {};

  constructor() {
    this.detectDeviceProfile();
  }

  private detectDeviceProfile() {
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const platform = navigator.platform || '';
    
    // Detect device type
    if (/oculus|quest/gi.test(userAgent)) {
      this.deviceType = 'quest';
      this.isQuest = true;
    } else if (/android|webos|iphone|ipod|blackberry|iemobile|opera mini|Mobile/gi.test(userAgent)) {
      this.deviceType = 'mobile';
      this.isMobile = true;
    } else if (/tablet|ipad|android(?!.*mobile)/gi.test(userAgent)) {
      this.deviceType = 'tablet';
      this.isTablet = true;
    } else {
      this.deviceType = 'desktop';
      this.isDesktop = true;
    }
    
    // Screen dimensions
    this.screenInfo = {
      width: window.screen.width,
      height: window.screen.height,
      orientation: window.screen.orientation?.angle || 0
    };

    // Device info
    this.deviceInfo = {
      userAgent: userAgent,
      platform: platform,
      deviceType: this.deviceType
    };
  }

  public getDeviceType(): 'quest' | 'mobile' | 'tablet' | 'desktop' {
    return this.deviceType;
  }

  public isQuestDevice(): boolean {
    return this.isQuest;
  }

  public isMobileDevice(): boolean {
    return this.isMobile;
  }

  public isTabletDevice(): boolean {
    return this.isTablet;
  }

  public isDesktopDevice(): boolean {
    return this.isDesktop;
  }

  public getDeviceInfo(): any {
    return this.deviceInfo;
  }

  public getScreenInfo(): any {
    return this.screenInfo;
  }
}