export function LoadingScreen({ label = "Loading workspace..." }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-hero-wash px-6">
      <div className="flex flex-col items-center gap-4 rounded-[32px] border border-white/70 bg-white/85 px-8 py-10 shadow-panel">
        <div className="size-12 animate-spin rounded-full border-4 border-brand/15 border-t-brand" />
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
