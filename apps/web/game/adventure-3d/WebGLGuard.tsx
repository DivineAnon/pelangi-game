'use client';
import { ui } from '@pelangi/content';
import { Component, type ReactNode } from 'react';
import { activeChild, useStore } from '@/services/store';

/** Old devices may refuse WebGL: show a message instead of a blank page. */
export class WebGLGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    const lang = activeChild(useStore.getState().save)?.profile.lang ?? 'id';
    return <p className="absolute inset-0 m-auto h-fit max-w-md p-6 text-center text-xl font-extrabold">{ui.no3d[lang]}</p>;
  }
}
