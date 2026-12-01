// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { renderInBrowser } from '../test/render.js';
import { EmbedBlock } from './EmbedBlock.jsx';
import { instagramEmbedUrl, normalizeEmbedUrl } from './registry.js';

let mounted;
afterEach(async () => { await mounted?.unmount(); mounted = null; document.body.innerHTML = ''; });

const SNIPPET = '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/DgX8F2jOp3c/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14"><a href="https://www.instagram.com/reel/DgX8F2jOp3c/">A post</a></blockquote><script async src="//www.instagram.com/embed.js"></script>';
const FRAME = 'https://www.instagram.com/reel/DgX8F2jOp3c/embed/';

describe('Instagram embeds', () => {
  it('reads the post address out of the whole embed code', () => {
    expect(instagramEmbedUrl(SNIPPET)).toBe(FRAME);
  });
  it('keeps the caption when the embed code asks for it', () => {
    expect(instagramEmbedUrl(SNIPPET.replace('data-instgrm-version', 'data-instgrm-captioned data-instgrm-version'))).toBe(`${FRAME}captioned/`);
  });
  it('accepts plain links', () => {
    expect(instagramEmbedUrl('https://www.instagram.com/reel/DgX8F2jOp3c/?igsh=abc')).toBe(FRAME);
    expect(instagramEmbedUrl(' https://instagram.com/alta.seminary/reels/DgX8F2jOp3c ')).toBe(FRAME);
    expect(instagramEmbedUrl('https://www.instagram.com/p/AbC-1_2/')).toBe('https://www.instagram.com/p/AbC-1_2/embed/');
    expect(instagramEmbedUrl(FRAME)).toBe(FRAME);
  });
  it('ignores profiles and look-alike addresses', () => {
    expect(instagramEmbedUrl('https://www.instagram.com/alta.seminary/')).toBe('');
    expect(instagramEmbedUrl('https://instagram.com.evil.example/p/abc/')).toBe('');
    expect(instagramEmbedUrl('<blockquote data-instgrm-permalink="https://evil.example/p/abc/"></blockquote>')).toBe('');
  });
  it('works whichever provider is selected', () => {
    for (const type of ['youtube', 'custom', 'instagram']) expect(normalizeEmbedUrl(type, SNIPPET)).toBe(FRAME);
  });
  it('shows the post right away and takes the height Instagram reports', async () => {
    mounted = await renderInBrowser(<EmbedBlock embedType="custom" url={SNIPPET} />);
    const frame = mounted.container.querySelector('iframe');
    expect(frame.getAttribute('src')).toBe(FRAME);
    expect(mounted.container.querySelector('script, blockquote')).toBeNull();
    const send = (origin, height) => act(async () => {
      window.dispatchEvent(new MessageEvent('message', { origin, source: frame.contentWindow, data: JSON.stringify({ type: 'MEASURE', details: { height } }) }));
    });
    await send('https://evil.example', 5000);
    expect(frame.style.height).toBe('640px');
    await send('https://www.instagram.com', 812);
    expect(frame.style.height).toBe('812px');
  });
});
