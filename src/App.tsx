import React from 'react';
import CameraControlCard from './components/CameraControlCard';

function App() {
  const handlePanTilt = (dx: number, dy: number) => {
    console.log('panTilt', {dx, dy});
  };
  const handleZoom = (delta: number) => {
    console.log('zoom', delta);
  };
  const handleFocus = (delta: number) => {
    console.log('focus', delta);
  };
  const handleSave = () => {
    console.log('save position');
  };
  const handleSnapshot = () => {
    console.log('snapshot');
  };

  return (
    <div className="app-canvas" style={{background:'#f0f0f0', minHeight:'100vh', display:'flex', justifyContent:'center', alignItems:'center'}}>
      <CameraControlCard
        online={true}
        onPanTilt={handlePanTilt}
        onZoom={handleZoom}
        onFocus={handleFocus}
        onSave={handleSave}
        onSnapshot={handleSnapshot}
      />
    </div>
  );
}

export default App;
