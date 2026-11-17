import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './dialog';
import { Button } from './button';
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Trash2,
  Send,
  Loader2,
  Info,
  Flame,
} from 'lucide-react';

export type ConfirmVariant = 'danger' | 'warning' | 'success' | 'primary' | 'info';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  icon?: 'trash' | 'logout' | 'publish' | 'warning' | 'send' | 'flame' | 'check';
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  icon,
  isLoading = false,
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'logout':
        return <LogOut className="h-6 w-6 text-red-400" />;
      case 'trash':
        return <Trash2 className="h-6 w-6 text-red-400" />;
      case 'publish':
      case 'check':
        return <CheckCircle2 className="h-6 w-6 text-emerald-400" />;
      case 'send':
        return <Send className="h-6 w-6 text-blue-400" />;
      case 'flame':
        return <Flame className="h-6 w-6 text-amber-400 fill-amber-400" />;
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-amber-400" />;
      default:
        if (variant === 'danger') return <AlertTriangle className="h-6 w-6 text-red-400" />;
        if (variant === 'warning') return <AlertCircle className="h-6 w-6 text-amber-400" />;
        if (variant === 'success') return <CheckCircle2 className="h-6 w-6 text-emerald-400" />;
        return <Info className="h-6 w-6 text-blue-400" />;
    }
  };

  const getIconWrapperClass = () => {
    switch (variant) {
      case 'danger':
        return 'bg-red-950/70 border-red-500/40 text-red-400';
      case 'warning':
        return 'bg-amber-950/70 border-amber-500/40 text-amber-400';
      case 'success':
        return 'bg-emerald-950/70 border-emerald-500/40 text-emerald-400';
      default:
        return 'bg-blue-950/70 border-blue-500/40 text-blue-400';
    }
  };

  const getConfirmButtonClass = () => {
    switch (variant) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-500 text-white font-bold shadow-lg shadow-red-950/60';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-lg shadow-amber-950/60';
      case 'success':
        return 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-950/60';
      default:
        return 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold shadow-lg shadow-red-950/60';
    }
  };

  const handleConfirmClick = async () => {
    await onConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isLoading && !open && onClose()}>
      <DialogContent className="bg-[#090F26] border border-white/15 text-white max-w-md p-6 shadow-2xl rounded-2xl">
        <DialogHeader className="flex flex-col items-center sm:items-start gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`p-3 rounded-2xl border flex items-center justify-center shrink-0 shadow-inner ${getIconWrapperClass()}`}
            >
              {getIcon()}
            </div>
            <div className="space-y-1.5 text-left">
              <DialogTitle className="text-lg font-black text-white leading-tight">
                {title}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-300 leading-relaxed">
                {description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="flex flex-row justify-end gap-2.5 pt-6 mt-2 border-t border-white/10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={onClose}
            className="text-xs border-white/15 text-slate-200 bg-white/5 hover:bg-white/10 rounded-xl px-4"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isLoading}
            onClick={handleConfirmClick}
            className={`text-xs rounded-xl px-4 transition-all ${getConfirmButtonClass()}`}
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
            <span>{confirmText}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
