import { AfterViewInit, Component, signal } from '@angular/core';

interface LegacyConcordApp {
  start(): void;
}

interface ConcordWindow extends Window {
  OAT?: {
    app?: LegacyConcordApp;
  };
}

const LEGACY_SCRIPTS = [
  'vendor/oat-vendor.js',
  'vendor/icons.js',
  'js/core/util.js',
  'js/core/vendor.js',
  'js/core/project.js',
  'js/core/bundle.js',
  'js/core/validate.js',
  'js/core/spectral.js',
  'js/core/amf2spectral.js',
  'js/core/ruleconfig.js',
  'js/core/ops.js',
  'js/core/compare.js',
  'js/core/merge.js',
  'js/core/export.js',
  'js/core/writer.js',
  'js/ui/examples-data.js',
  'js/ui/dom.js',
  'js/ui/fileio.js',
  'js/ui/yaml-highlight.js',
  'js/ui/forms.js',
  'js/ui/schema.js',
  'js/ui/content.js',
  'js/ui/pages.js',
  'js/ui/explorer.js',
  'js/ui/yaml-editor.js',
  'js/ui/validation.js',
  'js/ui/save.js',
  'js/ui/rules.js',
  'js/ui/compare-view.js',
  'js/ui/app.js',
];

@Component({
  selector: 'concord-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements AfterViewInit {
  readonly startupError = signal('');

  async ngAfterViewInit(): Promise<void> {
    try {
      for (const source of LEGACY_SCRIPTS) {
        await this.loadScript(source);
      }

      const legacyApp = (window as ConcordWindow).OAT?.app;
      if (!legacyApp) {
        throw new Error('The Concord runtime did not expose its application entry point.');
      }
      legacyApp.start();
    } catch (error) {
      console.error('Concord could not start.', error);
      this.startupError.set('No se pudo iniciar el editor. Recarga la página para volver a intentarlo.');
    }
  }

  private loadScript(source: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(source, document.baseURI).toString();
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Could not load Concord runtime script: ${source}`));
      document.body.appendChild(script);
    });
  }
}
