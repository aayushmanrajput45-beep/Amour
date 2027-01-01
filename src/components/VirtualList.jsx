import React, { useLayoutEffect, useRef, useState } from 'react';

// Lightweight virtualizer: only visible messages are in the DOM.
// Measured heights are cached so variable-length bubbles never jump.
export default function VirtualList({ items, renderItem, getKey, estimate = 76, overscan = 6, bottomSignal = 0, onNearTop }) {
  const box = useRef(null);
  const heights = useRef(new Map());
  const [scrollTop, setScrollTop] = useState(0);
  const [vh, setVh] = useState(600);

  const offsets = [0];
  for (let i = 0; i < items.length; i++) offsets.push(offsets[i] + (heights.current.get(getKey(items[i])) || estimate));
  const total = offsets[items.length] || 0;

  let start = 0;
  while (start < items.length && offsets[start + 1] < scrollTop - 200) start++;
  let end = start;
  while (end < items.length && offsets[end] < scrollTop + vh + 400) end++;
  start = Math.max(0, start - overscan);
  end = Math.min(items.length, end + overscan);

  // Measure rendered rows once, update cache only on real change.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVh(el.clientHeight || 600));
    ro.observe(el);
    setVh(el.clientHeight || 600);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let changed = false;
    for (const node of el.querySelectorAll('[data-vk]')) {
      const k = node.getAttribute('data-vk');
      const h = node.getBoundingClientRect().height;
      if (h && Math.abs((heights.current.get(k) || estimate) - h) > 1) {
        heights.current.set(k, h);
        changed = true;
      }
    }
    if (changed) setScrollTop((s) => s); // re-render with fresh offsets
  });

  useLayoutEffect(() => {
    const el = box.current;
    if (el && bottomSignal) el.scrollTop = el.scrollHeight;
  }, [bottomSignal]);

  const onScroll = (e) => {
    const t = e.currentTarget.scrollTop;
    setScrollTop(t);
    if (t < 120) onNearTop?.();
  };

  return (
    <div className="chat-scroll" ref={box} onScroll={onScroll}>
      <div className="chat-inner" style={{ height: total }}>
        {items.slice(start, end).map((item, idx) => {
          const i = start + idx;
          const key = getKey(item);
          return (
            <div key={key} data-vk={key} style={{ position: 'absolute', top: offsets[i], left: 0, right: 0 }}>
              {renderItem(item)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
