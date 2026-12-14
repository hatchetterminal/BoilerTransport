import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App.jsx';
import LaunchExperience from '@/components/common/LaunchExperience';
import '@/index.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MotionConfig } from 'framer-motion';
import AppErrorBoundary from '@/components/common/AppErrorBoundary';

ReactDOM.createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <LaunchExperience>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </LaunchExperience>
  </MotionConfig>,
);
