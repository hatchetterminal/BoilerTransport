import { Component } from 'react';
import { DEFAULT_SUPPORT_EMAIL } from '@/lib/contact';

export default class AppErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main
        role="alert"
        className="min-h-screen flex items-center justify-center bg-background px-6 text-foreground"
      >
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-xl font-bold">Boiler Transport could not open this screen</h1>
          <p className="text-sm text-muted-foreground">
            Reopen the app and try again. Your saved preferences stay on this device.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 rounded-xl bg-[#CEB888] px-5 font-semibold text-neutral-900"
          >
            Reopen app
          </button>
          <a
            href={`mailto:${DEFAULT_SUPPORT_EMAIL}?subject=Boiler%20Transport%20Error`}
            className="flex min-h-11 items-center justify-center text-sm underline underline-offset-2"
          >
            Contact support
          </a>
        </div>
      </main>
    );
  }
}
