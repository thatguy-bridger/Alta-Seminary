// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { renderInBrowser } from '../test/render.js';
import { CarouselBlock } from './CarouselBlock.jsx';
import { BlockRenderer } from './BlockRenderer.jsx';

globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };

let mounted;
afterEach(async () => { await mounted?.unmount(); mounted = null; document.body.innerHTML = ''; });

const photo = (id, extra = {}) => ({ id, type: 'media', props: { image: `https://x/${id}.webp`, ...extra } });
const dialog = () => document.querySelector('[role="dialog"]');
const click = (el) => act(async () => { el.click(); });
const enlargeButtons = () => [...mounted.container.querySelectorAll('button[aria-label^="Enlarge photo"]')];
// Drawn into <body>, outside the carousel's moving track, or it gets cropped to the slide.
const expectFullScreen = () => { expect(dialog().parentElement).toBe(document.body); expect(mounted.container.contains(dialog())).toBe(false); };

describe('click to enlarge inside a carousel', () => {
  it('enlarges a photo slide outside the carousel, and closes again', async () => {
    mounted = await renderInBrowser(<CarouselBlock items={[photo('a'), photo('b')]} autoplay={false} />);
    await click(enlargeButtons()[0]);
    expectFullScreen();
    expect(dialog().querySelector('img').getAttribute('src')).toBe('https://x/a.webp');
    await click(dialog());
    expect(dialog()).toBeNull();
    await click(enlargeButtons()[0]);
    await act(async () => { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(dialog()).toBeNull();
  });
  it('does the same for an image block used as a slide', async () => {
    mounted = await renderInBrowser(<BlockRenderer blocks={[{ id: 'c', type: 'carousel', props: { items: [{ id: 'i', type: 'image', props: { imageUrl: 'https://x/i.webp', lightbox: true } }] } }]} />);
    await click(mounted.container.querySelector('img'));
    expectFullScreen();
    await click(dialog());
    expect(dialog()).toBeNull();
  });
  it('works on the repeated copies in the smooth slider, which stay out of the tab order', async () => {
    mounted = await renderInBrowser(<CarouselBlock items={[photo('a'), photo('b'), photo('c')]} smoothScroll />);
    const buttons = enlargeButtons();
    const copy = buttons[buttons.length - 1];
    expect(copy.closest('[inert]')).toBeNull();
    expect(copy.getAttribute('tabindex')).toBe('-1');
    await click(copy);
    expectFullScreen();
  });
  it('leaves linked photos as links, and can be switched off', async () => {
    mounted = await renderInBrowser(<CarouselBlock items={[photo('a', { link: '/x' })]} />);
    expect(enlargeButtons()).toHaveLength(0);
    await mounted.unmount();
    mounted = await renderInBrowser(<CarouselBlock items={[photo('a')]} disableEnlarge />);
    expect(enlargeButtons()).toHaveLength(0);
  });
});
