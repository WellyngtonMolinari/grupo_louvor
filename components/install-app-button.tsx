'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Check } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

interface InstallAppButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  showText?: boolean;
  className?: string;
}

export function InstallAppButton({ 
  variant = 'default', 
  size = 'default', 
  showText = true,
  className = ''
}: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    // Verifica se já está instalado
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isInWebAppiOS = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsInstalled(isStandalone || isInWebAppiOS);
    };

    checkInstalled();

    // Listener para o evento de instalação
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    // Listener para quando o app é instalado
    const appInstalledHandler = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', appInstalledHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', appInstalledHandler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    setIsInstalling(true);

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } catch (error) {
      console.error('Erro ao instalar o app:', error);
    } finally {
      setIsInstalling(false);
    }
  };

  // Se já está instalado, mostra status
  if (isInstalled) {
    return showText ? (
      <Button variant="ghost" size={size} className={`${className} cursor-default`} disabled>
        <Check className="w-4 h-4 mr-2" />
        App Instalado
      </Button>
    ) : (
      <Button variant="ghost" size={size} className={`${className} cursor-default`} disabled>
        <Check className="w-4 h-4" />
      </Button>
    );
  }

  // Se não há prompt disponível, não mostra o botão
  if (!deferredPrompt) {
    return null;
  }

  return (
    <Button 
      onClick={handleInstallClick}
      variant={variant}
      size={size}
      className={className}
      disabled={isInstalling}
    >
      {isInstalling ? (
        <>
          <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {showText && 'Instalando...'}
        </>
      ) : (
        <>
          <Download className="w-4 h-4 mr-2" />
          {showText && 'Instalar App'}
        </>
      )}
    </Button>
  );
}

// Componente específico para mobile com ícone de smartphone
export function MobileInstallButton({ className = '' }: { className?: string }) {
  return (
    <InstallAppButton 
      variant="outline" 
      size="sm" 
      showText={false}
      className={`${className} md:hidden`}
    />
  );
}

// Componente para desktop com texto completo
export function DesktopInstallButton({ className = '' }: { className?: string }) {
  return (
    <InstallAppButton 
      variant="default" 
      size="default" 
      showText={true}
      className={`${className} hidden md:inline-flex`}
    />
  );
}

