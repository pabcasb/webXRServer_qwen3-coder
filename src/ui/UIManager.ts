import { XRManager } from '../xr/XRManager';
import { SceneManager } from '../scene/SceneManager';
import { CapabilityDetector } from '../core/CapabilityDetector';

export class UIManager {
  private xrManager: XRManager;
  private sceneManager: SceneManager;
  
  constructor(xrManager: XRManager, sceneManager: SceneManager) {
    this.xrManager = xrManager;
    this.sceneManager = sceneManager;
  }

  updateCapabilities(capabilityDetector: CapabilityDetector) {
    const capabilitiesDiv = document.getElementById('capabilities')!;
    const deviceType = capabilityDetector.getCapabilities().deviceType;
    
    capabilitiesDiv.innerHTML = `
      <h3>Device Capabilities</h3>
      <div>Device Type: ${deviceType}</div>
      <div>WebXR Supported: ${capabilityDetector.webXRSupported ? '✅' : '❌'}</div>
      <div>Immersive-AR: ${capabilityDetector.immersiveARSupported ? '✅' : '❌'}</div>
      <div>Hit-Test: ${capabilityDetector.hitTestSupported ? '✅' : '❌'}</div>
      <div>Plane Detection: ${capabilityDetector.planeDetectionSupported ? '✅' : '❌'}</div>
      <div>Anchors: ${capabilityDetector.anchorsSupported ? '✅' : '❌'}</div>
      <div>Passthrough: ${capabilityDetector.passthroughSupported ? '✅' : '❌'}</div>
    `;
    
    // Update button based on capabilities
    const enterXRBtn = document.getElementById('enter-xr-btn')!;
    if (capabilityDetector.webXRSupported) {
      enterXRBtn.textContent = 'Enter AR';
      enterXRBtn.disabled = false;
    } else {
      enterXRBtn.textContent = 'XR Not Supported';
      enterXRBtn.disabled = true;
    }
  }

  updateXRStatus(status: string) {
    const statusDiv = document.getElementById('status')!;
    statusDiv.textContent = status;
  }

  updateAnchorCount(count: number) {
    const anchorsDiv = document.getElementById('anchors-count')!;
    anchorsDiv.textContent = `Anchors: ${count}`;
  }

  updatePlaneCount(count: number) {
    const planesDiv = document.getElementById('planes-count')!;
    planesDiv.textContent = `Planes: ${count}`;
  }
}