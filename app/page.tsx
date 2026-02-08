"use client";

import React, { lazy, Suspense, useEffect, useState } from 'react';

const App = lazy(() => import('@/App'));

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin w-12 h-12 border-4 border-gold-primary border-t-transparent rounded-full"></div>
    </div>
  );
}

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Loading />;
  }

  return (
    <Suspense fallback={<Loading />}>
      <App />
    </Suspense>
  );
}
