'use client';

import { useState } from 'react';
import { PWAInstallPrompt } from './pwa-install-prompt';
import { OfflineIndicator } from './offline-indicator';
import { UpdatePrompt } from './update-prompt';
import { usePWA } from '@/hooks/use-pwa';

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const { updateAvailable } = usePWA();
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);

  // Show update prompt when update is available
  if (updateAvailable && !showUpdatePrompt) {
    setShowUpdatePrompt(true);
  }

  return (
    <>
      {children}
      <PWAInstallPrompt />
      <OfflineIndicator />
      {showUpdatePrompt && (
        <UpdatePrompt onDismiss={() => setShowUpdatePrompt(false)} />
      )}
    </>
  );
}

