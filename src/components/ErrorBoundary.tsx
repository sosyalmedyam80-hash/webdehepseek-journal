import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  resetKey?: string | number | null;
  onReset?: () => void;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: ''
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const err = error instanceof Error ? error : new Error(String(error ?? 'Bilinmeyen uygulama hatası'));
    return {
      hasError: true,
      errorMessage: err.message || 'İçerik işlenirken beklenmedik bir hata oluştu.',
      errorStack: err.stack || ''
    };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo): void {
    try {
      console.error('[WebdeHepSeeK ErrorBoundary]', error, errorInfo?.componentStack);
    } catch {
      // Ignore console errors
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '', errorStack: '' });
    }
  }

  handleGoHome = (): void => {
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('haber');
        const cleanUrl = `${url.pathname}${url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''}`;
        window.history.replaceState({}, '', cleanUrl || '/');
      }
    } catch {
      // Ignore URL errors
    }

    this.setState({ hasError: false, errorMessage: '', errorStack: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = (): void => {
    try {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('haber');
        const cleanUrl = `${url.pathname}${url.searchParams.toString() ? `?${url.searchParams.toString()}` : ''}`;
        window.location.href = cleanUrl || '/';
      }
    } catch {
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { fallbackTitle = 'İçerik görüntülenirken bir sorun oluştu', compact = false } = this.props;

    return (
      <div
        className={
          compact
            ? 'w-full bg-[#060913] text-[#F8FAFC] p-6 sm:p-10 flex items-center justify-center min-h-[60vh]'
            : 'min-h-screen w-full bg-[#060913] text-[#F8FAFC] p-5 sm:p-8 flex items-center justify-center font-sans'
        }
      >
        <div className="max-w-xl w-full bg-[#0D1526] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
          <div className="h-1 w-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#F59E0B]" />
          <div className="p-6 sm:p-8 space-y-5 text-left">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FBBF24] flex items-center justify-center shrink-0">
                <AlertTriangle size={22} />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8] block">
                  WEBDEHEPSEEK GÜVENLİ KURTARMA EKRANI
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#F8FAFC] leading-snug">
                  {fallbackTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                  Beklenmeyen bir veri veya bileşen hatası yakalandı. Uygulamanın geri kalanı güvende; tek tıkla ana sayfaya dönebilirsiniz.
                </p>
              </div>
            </div>

            <div className="bg-[#060913] border border-[#1E293B] rounded-xl p-3.5 space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#94A3B8] block">
                Hata Detayı
              </span>
              <p className="text-xs font-mono text-[#FCD34D] break-words">
                {this.state.errorMessage}
              </p>
              {this.state.errorStack && (
                <details className="pt-1">
                  <summary className="text-[11px] font-mono text-[#94A3B8] cursor-pointer hover:text-[#CBD5E1]">
                    Teknik kayıtları göster
                  </summary>
                  <pre className="mt-2 text-[10px] font-mono text-[#94A3B8] whitespace-pre-wrap break-all max-h-36 overflow-y-auto bg-[#0B1220] p-2.5 rounded-lg border border-[#1E293B]">
                    {this.state.errorStack}
                  </pre>
                </details>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex-1 py-3 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <Home size={15} />
                <span>Ana Sayfaya Dön</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="py-3 px-4 bg-[#111C33] hover:bg-[#1E293B] border border-[#334155] text-[#F8FAFC] text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                <span>Yenile</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export const RuntimeGuardBanner: React.FC = () => {
  const [runtimeError, setRuntimeError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleWindowError = (event: ErrorEvent) => {
      const msg = String(event?.message || event?.error?.message || '').trim();
      // Ignore noisy non-fatal resize observer / cross-origin script errors
      if (!msg || msg.includes('ResizeObserver loop') || msg === 'Script error.') {
        return;
      }
      console.error('[WebdeHepSeeK GlobalError]', event.error || msg);
      setRuntimeError(msg);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event?.reason;
      const msg =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
            ? reason
            : '';
      // Prevent browser crash noise on aborted fetches or offline network errors
      if (!msg || msg.includes('AbortError') || msg.includes('Failed to fetch') || msg.includes('Load failed')) {
        event.preventDefault();
        return;
      }
      console.error('[WebdeHepSeeK UnhandledRejection]', reason);
      event.preventDefault();
      setRuntimeError(msg);
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  if (!runtimeError) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-[60] bg-[#0D1526] border border-[#F59E0B]/50 text-[#F8FAFC] rounded-2xl p-4 shadow-2xl flex items-start gap-3">
      <AlertTriangle size={18} className="text-[#FBBF24] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="text-xs font-bold text-[#F8FAFC]">Geçici bir çalışma hatası yakalandı</div>
        <p className="text-[11px] font-mono text-[#CBD5E1] break-words line-clamp-2">{runtimeError}</p>
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setRuntimeError(null);
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('haber');
                window.history.replaceState({}, '', url.pathname || '/');
              } catch {
                // ignore
              }
            }}
            className="px-3 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold rounded-lg transition-colors"
          >
            Kapat & Devam Et
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-3 py-1 bg-[#111C33] border border-[#334155] text-[#CBD5E1] text-[11px] font-bold rounded-lg hover:text-white transition-colors"
          >
            Yenile
          </button>
        </div>
      </div>
    </div>
  );
};
