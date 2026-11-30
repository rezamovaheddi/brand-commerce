"use client";

import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const rtlTheme = createTheme({
  direction: "rtl",
  typography: {
    fontFamily: "var(--font-vazir), 'Vazirmatn RD UI FD', 'Vazirmatn', Tahoma, Arial, sans-serif",
    h1: { fontWeight: 800, letterSpacing: 0 },
    h2: { fontWeight: 800, letterSpacing: 0 },
    h3: { fontWeight: 700, letterSpacing: 0 },
    h4: { fontWeight: 700, letterSpacing: 0 },
    h5: { fontWeight: 700, letterSpacing: 0 },
    h6: { fontWeight: 700, letterSpacing: 0 },
    body1: { letterSpacing: 0 },
    body2: { letterSpacing: 0 },
    button: { fontWeight: 700, letterSpacing: 0, textTransform: "none" },
  },
  palette: {
    primary: {
      main: "#5C2E42",
      dark: "#3D1F2D",
      light: "#C9A875",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#3D1F2D",
      light: "#5C2E42",
      dark: "#3D1F2D",
      contrastText: "#FFFFFF",
    },
    text: {
      primary: "#1F1A1C",
      secondary: "#705649",
    },
    background: {
      default: "#F9F7F4",
      paper: "#FFFFFF",
    },
    divider: "#E8E2DC",
  },
  shape: {
    borderRadius: 18,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          minHeight: 44,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 8px 24px rgba(92, 46, 66, 0.18)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: "0 8px 24px rgba(31, 26, 28, 0.06)",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: "16px !important",
          border: "1px solid #E8E2DC",
          boxShadow: "0 4px 16px rgba(31, 26, 28, 0.06)",
          "&::before": { display: "none" },
        },
      },
    },
  },
});

export default function MuiRtlThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [{ cache, flush }] = useState(() => {
    const emotionCache = createCache({ key: "dv-mui" });
    emotionCache.compat = true;
    const prevInsert = emotionCache.insert;
    let inserted: string[] = [];
    emotionCache.insert = (...args) => {
      const serialized = args[1];
      if (emotionCache.inserted[serialized.name] === undefined) {
        inserted.push(serialized.name);
      }
      return prevInsert(...args);
    };
    const flushFn = () => {
      const prevInserted = inserted;
      inserted = [];
      return prevInserted;
    };
    return { cache: emotionCache, flush: flushFn };
  });

  useServerInsertedHTML(() => {
    const names = flush();
    if (names.length === 0) return null;
    let styles = "";
    for (const name of names) {
      styles += cache.inserted[name];
    }
    return (
      <style
        key={cache.key}
        data-emotion={`${cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={rtlTheme}>{children}</ThemeProvider>
    </CacheProvider>
  );
}
