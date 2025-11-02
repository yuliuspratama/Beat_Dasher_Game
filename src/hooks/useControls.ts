import { useEffect, useCallback } from 'react';
import { GAME_CONFIG } from '@/utils/constants';

export interface ControlHandlers {
  onLaneLeft: () => void;
  onLaneRight: () => void;
  onJump: () => void;
  onPause: () => void;
}

export function useControls(handlers: ControlHandlers) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    switch (event.key.toLowerCase()) {
      case 'a':
      case 'arrowleft':
        event.preventDefault();
        handlers.onLaneLeft();
        break;
      case 'd':
      case 'arrowright':
        event.preventDefault();
        handlers.onLaneRight();
        break;
      case ' ':
      case 'w':
      case 'arrowup':
        event.preventDefault();
        handlers.onJump();
        break;
      case 'escape':
      case 'p':
        event.preventDefault();
        handlers.onPause();
        break;
    }
  }, [handlers]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return {
    // Touch controls can be added here for mobile support
  };
}
