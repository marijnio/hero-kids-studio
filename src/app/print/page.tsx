import React, { Suspense } from 'react';
import { PrintStudioClient } from '@/components/PrintStudioClient';

export default function PrintPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="h-64 rounded-2xl bg-linen animate-pulse" />
        </div>
      }
    >
      <PrintStudioClient />
    </Suspense>
  );
}
