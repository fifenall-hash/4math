/**
 * 4math (토끼네 수학 놀이터) — PWA 간편 설치, Service Worker 및 전체화면 모드 매니저
 */

export class PWAManager {
  constructor({ onStateChange, onFullscreenChange, onToast } = {}) {
    this.deferredPrompt = null;
    this.isInstalled = this._detectStandalone();
    this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    this.isAndroid = /Android/i.test(navigator.userAgent);
    this.swReady = false;
    this.onStateChange = onStateChange || (() => {});
    this.onFullscreenChange = onFullscreenChange || (() => {});
    this.onToast = onToast || (() => {});

    this._wasFullscreen = this.isFullscreen();
    this._userExitedFullscreen = false;
    this._autoFullscreenAttempted = false;

    this._init();
    this._initFullscreen();
  }

  _detectStandalone() {
    return (
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  isFullscreenSupported() {
    const el = document.documentElement;
    return !!(
      (document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
      (el.requestFullscreen || el.webkitRequestFullscreen)
    );
  }

  isFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      window.matchMedia('(display-mode: fullscreen)').matches
    );
  }

  async enterFullscreen({ silent = false } = {}) {
    const el = document.documentElement;
    if (this.isFullscreen()) {
      this._wasFullscreen = true;
      this.onFullscreenChange(true, this.isFullscreenSupported());
      return true;
    }

    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) {
      if (!silent) {
        this.onToast('📲 홈 화면에 앱으로 추가하면 전체화면으로 실행할 수 있어요!');
      }
      return false;
    }

    try {
      let result;
      try {
        result = req.call(el, { navigationUI: 'hide' });
      } catch {
        result = req.call(el);
      }
      if (result && typeof result.then === 'function') {
        await result;
      }
      this._userExitedFullscreen = false;
      this._wasFullscreen = this.isFullscreen();
      this.onFullscreenChange(this._wasFullscreen, this.isFullscreenSupported());
      return true;
    } catch {
      return false;
    }
  }

  async exitFullscreen() {
    this._userExitedFullscreen = true;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (!exit || !(document.fullscreenElement || document.webkitFullscreenElement)) {
      this._wasFullscreen = this.isFullscreen();
      this.onFullscreenChange(this._wasFullscreen, this.isFullscreenSupported());
      return false;
    }
    try {
      const result = exit.call(document);
      if (result && typeof result.then === 'function') {
        await result;
      }
      this._wasFullscreen = false;
      this.onFullscreenChange(false, this.isFullscreenSupported());
      return true;
    } catch {
      return false;
    }
  }

  async toggleFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      await this.exitFullscreen();
      return false;
    }
    this._userExitedFullscreen = false;
    return await this.enterFullscreen({ silent: false });
  }

  _initFullscreen() {
    const handleFsChange = () => {
      const nowFs = this.isFullscreen();
      if (this._wasFullscreen && !nowFs) {
        // 사용자가 ESC나 시스템 제스처로 전체화면을 해제한 경우 강제 재진입하지 않음
        this._userExitedFullscreen = true;
      }
      this._wasFullscreen = nowFs;
      this.onFullscreenChange(nowFs, this.isFullscreenSupported());
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);

    const fsMq = window.matchMedia('(display-mode: fullscreen)');
    fsMq.addEventListener?.('change', handleFsChange);

    // 이미 전체화면 PWA로 실행 중이 아니면 첫 사용자 상호작용 시 자동 전체화면 진입
    const tryAutoEnter = (e) => {
      if (this._autoFullscreenAttempted || this._userExitedFullscreen || this.isFullscreen()) {
        cleanupListeners();
        return;
      }
      // 사용자가 전체화면 토글 버튼을 직접 누른 경우는 토글 핸들러에 맡김
      if (e?.target?.closest?.('#btnToggleFullscreen')) {
        this._autoFullscreenAttempted = true;
        cleanupListeners();
        return;
      }
      if (e?.type === 'keydown' && e.key === 'Escape') {
        this._userExitedFullscreen = true;
        this._autoFullscreenAttempted = true;
        cleanupListeners();
        return;
      }
      this._autoFullscreenAttempted = true;
      cleanupListeners();
      this.enterFullscreen({ silent: true });
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', tryAutoEnter, true);
      window.removeEventListener('click', tryAutoEnter, true);
      window.removeEventListener('keydown', tryAutoEnter, true);
    };

    if (!this.isFullscreen() && this.isFullscreenSupported()) {
      // 일부 환경에서는 로드 직후에도 허용될 수 있으므로 조용히 시도 후, 미허용 시 첫 상호작용 대기
      this.enterFullscreen({ silent: true }).then((ok) => {
        if (ok) {
          this._autoFullscreenAttempted = true;
        } else if (!this._userExitedFullscreen) {
          window.addEventListener('pointerdown', tryAutoEnter, { capture: true });
          window.addEventListener('click', tryAutoEnter, { capture: true });
          window.addEventListener('keydown', tryAutoEnter, { capture: true });
        }
      });
    }

    this.onFullscreenChange(this.isFullscreen(), this.isFullscreenSupported());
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
