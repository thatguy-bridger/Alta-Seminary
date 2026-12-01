import React from 'react';

const ORIGIN = 'https://www.instagram.com';

// Instagram's frame reports its own height in a MEASURE message (this is what
// their embed.js listens for), so we can size it without loading their script.
export function InstagramFrame({ src, title }) {
  const ref = React.useRef(null);
  const [height, setHeight] = React.useState(null);
  // The frame is added only after the listener below, so the message can't be missed.
  const [listening, setListening] = React.useState(false);

  React.useEffect(() => {
    setHeight(null);
    const onMessage = (event) => {
      if (event.origin !== ORIGIN || event.source !== ref.current?.contentWindow) return;
      let data = event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch { return; }
      }
      const next = Number(data?.details?.height);
      if (data?.type === 'MEASURE' && next > 0) setHeight(Math.ceil(next));
    };
    window.addEventListener('message', onMessage);
    setListening(true);
    return () => window.removeEventListener('message', onMessage);
  }, [src]);

  return (
    <div style={{ maxWidth: 540, margin: '0 auto', minHeight: height ? undefined : 480 }}>
      {listening && (
        <iframe
          ref={ref}
          src={src}
          title={title}
          scrolling="no"
          allowFullScreen
          style={{ display: 'block', width: '100%', height: height || 640, border: 'none', background: '#fff', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}
        />
      )}
    </div>
  );
}
