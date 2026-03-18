# WebXR MR MVP

A minimal WebXR Mixed Reality application that works across multiple devices including Meta Quest 3, mobile devices, tablets, and desktop browsers.

## Features

- Cross-device compatibility (Quest 3, Android, iOS, tablets, desktop)
- WebXR AR support with fallbacks
- Plane detection visualization
- Anchor-based spatial stability
- Hit testing for object placement
- Responsive UI with capability detection
- Progressive degradation for older browsers

## Architecture

The application follows a modular architecture with clear separation of concerns:

- `src/core/` - Core components and utilities
- `src/xr/` - WebXR management including session handling
- `src/scene/` - 3D scene management and rendering
- `src/ui/` - User interface components
- `src/utils/` - Utility functions and helpers

## Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

## Usage

### Development Server

```bash
npm run dev
```

The application will be accessible at `https://localhost:5173`.

### Production Build

```bash
npm run build
```

## Testing on Different Devices

### Meta Quest 3

1. Connect Quest 3 to the same WiFi network as your development machine
2. Open Meta Browser
3. Navigate to `https://[YOUR_LOCAL_IP]:5173`
4. Accept the self-signed certificate when prompted

### Mobile/Tablet

1. Connect device to same WiFi network as development machine
2. Open browser and navigate to `https://[YOUR_LOCAL_IP]:5173`
3. Note that some features may be limited due to browser support

### Desktop

1. Open any modern browser
2. Navigate to `https://localhost:5173`
3. Uses fallback viewer with orbital controls

## Device Compatibility

### Mode A: Quest 3 (Full AR Support)
- immersive-ar session
- passthrough when available
- plane detection with visualization
- anchors for spatial stability
- hit-test placement

### Mode B: Mobile/Tablet (Partial AR Support)
- immersive-ar fallback if available
- fallback to non-XR mode if necessary
- hit-test positioning if available
- plane detection visualization if available
- anchors if supported

### Mode C: Mobile/Tablet (No XR Support)
- fallback to 3D viewer with orbit controls
- virtual ground plane for object placement
- limited interaction due to touch input

### Mode D: Desktop
- standard 3D viewer with orbit controls
- virtual plane for object placement
- full mouse/touch interaction

## HTTPS Requirement

WebXR requires a secure context (HTTPS) to function properly. Vite development server runs on `https://localhost:5173` which uses a self-signed certificate. When testing on mobile devices, ensure to accept the certificate to avoid connection issues.

## Troubleshooting

### Browser Not Supporting Immersive AR
- Some mobile browsers lack full WebXR support
- The app will gracefully degrade to fallback viewer mode
- Check browser compatibility at [webxr.info](https://webxr.info)

### Certificates Not Trusted
- Accept self-signed certificates on mobile devices
- Make sure the device and computer are on the same WiFi network

### No Planes Detected
- Ensure device supports plane detection
- Check lighting conditions
- Some devices may not support this feature at all

### Anchors Not Supported
- Older browsers may not support anchors
- The app will continue to function without spatial stability
- Objects will be placed temporarily

## Limitations

- No WebGPU support (using WebGL only)
- Passthrough access is limited to what browsers provide
- Device-specific plane detection and anchor support varies
- iPhone/iPad browser compatibility may be more limited
- Performance optimization is minimal in the MVP

## Future Improvements

- Add more advanced rendering optimizations
- Add support for additional WebXR features
- Implement more complex object interaction
- Add persistence for anchors and objects
- Improve performance on mobile devices