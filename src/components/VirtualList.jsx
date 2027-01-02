import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

// Ek row apni height khud measure karta hai — mount par turant, aur baad me
// jab bhi height badle (photo load ho, load fail hokar box chhupe, text wrap
// badle) ResizeObserver turant parent ko bata deta hai. Isse height-cache
// hamesha sahi rehta hai aur neeche wale bubbles kabhi overlap nahi karte.
function Row({ itemKey, top, onMeasure, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => {
      const h = el.getBoundingClientRect().height;
      if (h) onMeasure(itemKey, h);
    };
    report(); // mount par turant sahi height (pehle paint se pehle)
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [itemKey, onMeasure]);
  return (
    <div ref={ref} data-vk={itemKey} style={{ position: 'absolute', top, left: 0, right: 0 }}>
      {children}
    </div>
  );
}

// Lightweight virtualizer: only visible messages are in the DOM.
// Measured heights are cached so variable-length bubbles never jump.
export default function VirtualList({ items, renderItem, getKey, estimate = 76, overscan = 6, bottomSignal = 0, onNearTop }) {
  const box = useRef(null);
  const heights = useRef(new Map());
  const [scrollTop, setScrollTop] = useState(0);
  const [vh, setVh] = useState(600);
  const [, setVersion] = useState(0); // height-cache badle to re-render (fresh offsets)

  const onMeasure = useCallback((k, h) => {
    if (Math.abs((heights.current.get(k) || estimate) - h) > 1) {
      heights.current.set(k, h);
      setVersion((v) => v + 1);
    }
  }, [estimate]);

  const offsets = [0];
  for (let i = 0; i < items.length; i++) offsets.push(offsets[i] + (heights.current.get(getKey(items[i])) || estimate));
  const total = offsets[items.length] || 0;

  let start = 0;
  while (start < items.length && offsets[start + 1] < scrollTop - 200) start++;
  let end = start;
  while (end < items.length && offsets[end] < scrollTop + vh + 400) end++;
  start = Math.max(0, start - overscan);
  end = Math.min(items.length, end + overscan);

  // Container height (viewport window) ke liye observer.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setVh(el.clientHeight || 600);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setVh(el.clientHeight || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
            <Row key={key} itemKey={key} top={offsets[i]} onMeasure={onMeasure}>
              {renderItem(item)}
            </Row>
          );
        })}
      </div>
    </div>
  );
}
