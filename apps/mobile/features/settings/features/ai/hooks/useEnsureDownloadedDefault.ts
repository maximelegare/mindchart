import { useEffect } from "react";

export function useEnsureDownloadedDefault<T extends string>(
  catalogIds: readonly T[],
  files: Record<string, unknown>,
  currentDefault: T,
  setDefault: (id: T) => void
) {
  useEffect(() => {
    if (files[currentDefault]) return;
    const firstDownloaded = catalogIds.find((id) => files[id]);
    if (firstDownloaded) setDefault(firstDownloaded);
  }, [catalogIds, files, currentDefault, setDefault]);
}
