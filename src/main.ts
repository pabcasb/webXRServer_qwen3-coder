import { App } from './core/App';

// Initialize the application when the page loads
window.addEventListener('load', async () => {
  try {
    // Create app instance
    const app = new App();
    
    // Initialize app
    await app.init();
    
    // Start animation loop
    const animate = () => {
      app.update();
      requestAnimationFrame(animate);
    };
    
    animate();
    
    console.log('Application started successfully');
  } catch (error) {
    console.error('Failed to initialize application:', error);
  }
});