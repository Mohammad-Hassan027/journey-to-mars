import React from 'react'
import ReactDOM from 'react-dom/client'
import { useGLTF } from '@react-three/drei'
import App from './App.jsx'
import './index.css'

// PILLAR 2c: Preload heavy GLTF assets before the Canvas mounts 
// to ensure zero-latency initialisation of the Starship.
useGLTF.preload('/starship-opt.glb')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
