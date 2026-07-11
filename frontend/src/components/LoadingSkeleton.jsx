import React from 'react';

export const CardSkeleton = () => (
  <div className="glass-card bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden animate-pulse">
    <div className="aspect-video w-full bg-slate-200 dark:bg-slate-800" />
    <div className="p-5 space-y-3">
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3" />
      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6" />
      <div className="pt-3 border-t dark:border-slate-800 space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2" />
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3" />
      </div>
      <div className="pt-4 border-t dark:border-slate-800 flex justify-between items-center">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
      </div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 animate-pulse">
    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-1/6 mb-5" />
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex justify-between items-center py-3 border-b dark:border-slate-800 last:border-0">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/5" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/6" />
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-12" />
        </div>
      ))}
    </div>
  </div>
);

export const StatsSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
    {Array.from({ length: 4 }).map((_, idx) => (
      <div key={idx} className="glass-card p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-16" />
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-md w-10" />
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    ))}
  </div>
);
export default CardSkeleton;
