// @vitest-environment jsdom
import React, { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import CircularJSON from 'circular-json';
import App from './App';
import Countdown from './Components/CountdownV2';
import swal from 'sweetalert2';

vi.mock('worker-timers', () => ({
  setInterval: vi.fn(),
  clearInterval: vi.fn(),
  setTimeout: vi.fn(),
  clearTimeout: vi.fn()
}));
vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('timer app', () => {
  it('adds, restores and removes a timer across navigation and reload', async () => {
    const app = render(<App />);
    fireEvent.click(screen.getByTitle('Add timer'));
    fireEvent.change(screen.getByPlaceholderText('e.g. Zakum'), { target: { value: 'Boss' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Dungeon'), { target: { value: 'Map' } });
    fireEvent.click(screen.getByText('Add Timer'));
    expect(screen.getByText('Boss')).toBeTruthy();
    await waitFor(() => expect(CircularJSON.parse(localStorage.getItem('timers'))).toHaveLength(1));

    fireEvent.click(screen.getByText('Timers'));
    expect(window.location.pathname).toBe('/Timer');
    app.unmount();
    render(<App />);
    expect(screen.getByText('Boss')).toBeTruthy();
    expect(screen.getByText('Map')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Remove'));
    await waitFor(() => expect(CircularJSON.parse(localStorage.getItem('timers'))).toHaveLength(0));
  });

  it('restores timers saved in the previous CircularJSON format', () => {
    localStorage.setItem('timers', CircularJSON.stringify([{
      key: '3',
      props: { children: { key: '3', props: { name: 'Saved', map: 'Old map', channel: '7', delay: '20', notify: true } } }
    }]));
    localStorage.setItem('timerLayout', JSON.stringify([{ i: '3', x: 2, y: 1, w: 1, h: 1 }]));
    render(<App />);
    expect(screen.getByText('Saved')).toBeTruthy();
    expect(screen.getByText('Old map')).toBeTruthy();
    expect(screen.getByText('Ch 7')).toBeTruthy();
    expect(screen.getByTitle('Notifications on')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Remove'));
    expect(CircularJSON.parse(localStorage.getItem('timers'))).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem('timerLayout'))).toHaveLength(0);
  });

  it('plays the bundled sound when the notification opens', () => {
    const play = vi.fn();
    vi.stubGlobal('Audio', vi.fn(function () { this.play = play; }));
    const ref = createRef();
    render(<Countdown ref={ref} name="Boss" />);
    ref.current.fireSwal();
    const options = swal.fire.mock.lastCall[0];
    expect(options.title).toBe('Boss needs a tap');
    options.didOpen();
    expect(Audio).toHaveBeenCalledWith(expect.stringContaining('ding'));
    expect(play).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});
