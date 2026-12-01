import React, { useEffect, useRef, useState } from 'react';

export default function RevealSection({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: `translateY(${visible ? 0 : 32}px) scale(${visible ? 1 : 0.97})`,
        filter: `blur(${visible ? 0 : 5}px)`,
        transition: [
          `opacity 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
          `transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
          `filter 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
        ].join(', '),
        willChange: 'opacity, transform',
      }}
      className={className}
    >
      {children}
    </div>
  );
}
