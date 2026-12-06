import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from './FormInputs';

export const CountUp = ({ value, duration = 700 }) => {
  const prefersReducedMotion = useReducedMotion();
  const str = String(value ?? 0);
  const match = str.match(/^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/);

  const targetNum = match ? Number(match[2]) : null;
  const prefix = match ? match[1] : '';
  const suffix = match ? match[3] : '';
  const isFloat = match ? match[2].includes('.') : false;

  const [displayNum, setDisplayNum] = useState(() => (prefersReducedMotion || targetNum === null ? targetNum : 0));
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (targetNum === null || prefersReducedMotion) {
      setDisplayNum(targetNum);
      return;
    }

    const startVal = prevTargetRef.current;
    const startTime = performance.now();
    let rafId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (targetNum - startVal) * eased;
      setDisplayNum(isFloat ? Number(current.toFixed(1)) : Math.round(current));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevTargetRef.current = targetNum;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetNum, duration, prefersReducedMotion, isFloat]);

  if (targetNum === null) return <span>{str}</span>;
  const shown = prefersReducedMotion ? targetNum : displayNum;
  return (
    <span>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
};

export const StaggerGrid = ({ children, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.05 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem = ({ children, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 8 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
      }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const PageFade = ({ children, routeKey }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div>{children}</div>;
  }
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

export const DashboardSkeleton = () => (
  <div className="space-y-8" aria-busy="true" aria-label="Loading dashboard">
    <div className="flex justify-between items-center">
      <div className="space-y-2">
        <div className="skeleton h-7 w-64" />
        <div className="skeleton h-4 w-96" />
      </div>
      <div className="skeleton h-10 w-40" />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="bg-white border border-border rounded-xl p-5 space-y-3">
          <div className="flex justify-between">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-8 w-8 rounded-lg" />
          </div>
          <div className="skeleton h-7 w-16" />
          <div className="skeleton h-3 w-32" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-white border border-border rounded-xl p-6 space-y-4">
          <div className="skeleton h-5 w-40" />
          <div className="skeleton h-40 w-full" />
        </div>
      ))}
    </div>
  </div>
);

export const ErrorRetry = ({ message = 'Unable to load dashboard data.', onRetry }) => (
  <div className="bg-white border border-rose-200 rounded-xl p-8 text-center max-w-md mx-auto my-12">
    <div className="w-12 h-12 rounded-xl bg-rose-50 text-status-danger flex items-center justify-center mx-auto mb-3">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-ink">Something went wrong</h3>
    <p className="text-xs text-muted mt-1">{message}</p>
    {onRetry && (
      <Button onClick={onRetry} variant="secondary" size="sm" className="mt-4 gap-1.5">
        <RotateCw className="w-3.5 h-3.5" /> Retry
      </Button>
    )}
  </div>
);
