/**
 * 4math (토끼네 수학 놀이터) — PWA 간편 설치 및 Service Worker 매니저
 */

export class PWAManager {
  constructor({ onStateChange, onToast } = {}) {
    this.deferredPrompt = null;
    this.isInstalled = this._detectStandalone();
    this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    this.isAndroid = /Android/i.test(navigator.userAgent);
    this.swReady = false;
    this.onStateChange = onStateChange || (() => {});
    this.onToast = onToast || (() => {});
    this._init();
  }

  _detectStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.navigator.standalone === true
    );
  }

  _init() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.onStateChange(this.getState());
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.isInstalled = true;
      this.onStateChange(this.getState());
      this.onToast('🎀 토끼네 수학 놀이터 앱이 설치되었어요!');
    });

    const canRegisterSW =
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' ||
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1');

    if (canRegisterSW) {
      const registerSW = async () => {
        try {
          await navigator.serviceWorker.register('./sw.js');
          this.swReady = true;
          this.onStateChange(this.getState());
        } catch (err) {
          console.warn('[PWA] SW 등록 생략:', err);
        }
      };
      if (document.readyState === 'complete') registerSW();
      else window.addEventListener('load', registerSW, { once: true });
    }

    this.onStateChange(this.getState());
  }

  getState() {
    return {
      isInstalled: this.isInstalled,
      canNativePrompt: !!this.deferredPrompt,
      isIOS: this.isIOS,
      isAndroid: this.isAndroid,
      swReady: this.swReady,
    };
  }

  async triggerInstall() {
    if (this.isInstalled) {
      this.onToast('💖 이미 앱으로 설치되어 실행 중이에요!');
      return { status: 'already-installed' };
    }
    if (this.deferredPrompt) {
      const promptEvent = this.deferredPrompt;
      this.deferredPrompt = null;
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      this.onStateChange(this.getState());
      if (outcome === 'accepted') {
        this.onToast('📲 앱을 설치하고 있어요!');
        return { status: 'accepted' };
      }
      return { status: 'dismissed' };
    }
    return { status: 'manual-guide' };
  }
}
