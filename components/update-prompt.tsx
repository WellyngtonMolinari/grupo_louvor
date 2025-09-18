'use client';

import { Button } from '@/components/ui/button';
import { RefreshCw, X } from 'lucide-react';
import { usePWA } from '@/hooks/use-pwa';

interface UpdatePromptProps {
  onDismiss: () => void;
}

export function UpdatePrompt({ onDismiss }: UpdatePromptProps) {
  const { reloadApp } = usePWA();

  const handleUpdate = () => {
    reloadApp();
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-blue-600 text-white rounded-lg shadow-lg p-4 z-50 max-w-sm mx-auto">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold mb-1">
            Atualização Disponível
          </h3>
          <p className="text-sm text-blue-100 mb-3">
            Uma nova versão do app está disponível. Atualize para obter as últimas funcionalidades.
          </p>
          <div className="flex gap-2">
            <Button onClick={handleUpdate} size="sm" variant="secondary" className="flex-1">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button onClick={onDismiss} variant="ghost" size="sm" className="text-white hover:bg-blue-700">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

