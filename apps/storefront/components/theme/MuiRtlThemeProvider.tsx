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
      main: "#7A4B60",
      dark: "#653C4F",
      light: "#C38AA3",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#172343",
      light: "#26365D",
      dark: "#0F1830",
      contrastText: "#FFFFFF",
    },
    text: {
      primary: "#231A15",
      secondary: "#705649",
    },
    background: {
      default: "#F7F0E9",
      paper: "#FAF7F3",
    },
    divider: "#D8C8BC",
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
            boxShadow: "0 8px 24px rgba(122, 75, 96, 0.18)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: "0 8px 24px rgba(35, 26, 21, 0.06)",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: "16px !important",
          border: "1px solid #D8C8BC",
          boxShadow: "0 4px 16px rgba(35, 26, 21, 0.06)",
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
