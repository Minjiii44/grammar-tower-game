import React from 'react';
import { Play, RotateCcw, Home, BookOpen, Volume2, VolumeX } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenStudyHub: () => void;
  onReturnTitle: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenStudyHub,
  onReturnTitle,
  isMuted,
  onToggleMute
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
      <div className="w-full max-w-sm bg-stone-950 border border-stone-700/85 rounded-2xl p-6 text-white text-center shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-amber-400 mb-1">
          Climb Paused
        </h2>
        <p className="text-xs text-stone-400 mb-6">
          The rising magma has temporarily paused.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-600 to-red-700 hover:from-amber-500 hover:to-red-600 text-white font-bold text-sm uppercase rounded-xl border border-amber-300/40 transition shadow-lg cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" /> Resume (Esc)
          </button>

          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-stone-200 font-semibold text-xs uppercase rounded-xl border border-stone-700 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Restart Climb
          </button>

          <button
            onClick={onOpenStudyHub}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-stone-200 font-semibold text-xs uppercase rounded-xl border border-stone-700 transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-400" /> Grammar Study Hub
          </button>

          <button
            onClick={onToggleMute}
            className="flex items-center justify-center gap-2 py-2 px-4 bg-stone-900/70 hover:bg-stone-800 text-stone-300 font-medium text-xs rounded-xl border border-stone-800 transition cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>Sound: {isMuted ? 'Muted' : 'Enabled'}</span>
          </button>

          <button
            onClick={onReturnTitle}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-transparent hover:bg-stone-900 text-stone-400 hover:text-white font-semibold text-xs uppercase rounded-xl transition cursor-pointer mt-2"
          >
            <Home className="w-4 h-4" /> Exit to Menu
          </button>
        </div>
      </div>
    </div>
  );
};
