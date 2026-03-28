import React from 'react';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { SceneManager } from './components/sequences/SceneManager';
import { OceanAudio } from './components/layout/OceanAudio';
import './index.css';

function App() {
  return (
    <>
      <OceanAudio />
      <SmoothScroll>
        <SceneManager />
      </SmoothScroll>
    </>
  );
}

export default App;
