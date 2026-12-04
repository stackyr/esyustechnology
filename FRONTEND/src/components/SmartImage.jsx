import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';

/**
 * SmartImage
 * - Never displays default/placeholder images while database fetch is still in progress.
 * - Shows a smooth shimmer loading effect until live data arrives AND the fetched image finishes loading.
 */
export default function SmartImage({
  src,
  fallbackSrc = '',
  alt = '',
  className = '',
  style,
  dark = false,
  waitForFetch = true,
  shimmerClassName = '',
  onError,
  ...rest
}) {
  const { hasFetchedLive } = useData();
  const canShowSource = waitForFetch ? hasFetchedLive : true;

  const resolvedInitial = canShowSource ? (src || fallbackSrc || '') : '';
  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const imgRef = useRef(null);

  const activeSrc =
    canShowSource && resolvedInitial
      ? (failedSrc === resolvedInitial && fallbackSrc && fallbackSrc !== resolvedInitial
          ? fallbackSrc
          : resolvedInitial)
      : '';

  const isLoaded = Boolean(activeSrc && loadedSrc === activeSrc);

  useEffect(() => {
    const el = imgRef.current;
    if (el && activeSrc && el.complete && el.naturalWidth > 0) {
      setLoadedSrc(activeSrc);
    }
  }, [activeSrc]);

  return (
    <>
      {!isLoaded && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 z-[1] pointer-events-none ${
            dark ? 'smart-shimmer--dark' : 'smart-shimmer'
          } ${shimmerClassName}`}
        />
      )}
      {activeSrc && (
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          style={style}
          className={`${className} transition-opacity duration-500 ${isLoaded ? '' : 'opacity-0'}`}
          onLoad={() => setLoadedSrc(activeSrc)}
          onError={(e) => {
            if (failedSrc !== resolvedInitial && fallbackSrc && fallbackSrc !== resolvedInitial) {
              setFailedSrc(resolvedInitial);
            } else {
              setLoadedSrc(activeSrc);
            }
            if (typeof onError === 'function') onError(e);
          }}
          {...rest}
        />
      )}
    </>
  );
}
