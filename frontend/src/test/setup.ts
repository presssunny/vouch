import '@testing-library/jest-dom/vitest'

// jsdom doesn't implement matchMedia at all - every component that reads
// prefers-reduced-motion/prefers-color-scheme (usePrefersReducedMotion,
// useTheme) needs this stub to mount in tests. Reports "no preference" by
// default so animated components render their normal (non-reduced) path
// unless a test explicitly overrides window.matchMedia itself.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {}, // deprecated, some libraries still call it
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
})
