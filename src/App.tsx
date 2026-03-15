import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { FlowerForestScene } from "./scene/FlowerForestScene";
import "./App.css";

function App() {
  return (
    <main className="app-shell">
      <div className="canvas-wrap" aria-label="3D flower forest experience">
        <Canvas
          camera={{ position: [0, 2.35, 15.8], fov: 46, near: 0.1, far: 200 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: false }}
          fallback={
            <div className="unsupported">
              <p>WebGL is required to view this flower forest.</p>
            </div>
          }
        >
          <Suspense fallback={null}>
            <FlowerForestScene />
          </Suspense>
        </Canvas>
      </div>
    </main>
  );
}

export default App;
