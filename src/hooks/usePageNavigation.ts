import { useCallback, useEffect } from "react";
import { NavigateOptions, To, useLocation, useNavigate } from "react-router";

class ScrollRestorationStore {
  positions = new Map<string, number>();

  save(key: string, pos: number) {
    this.positions.set(key, pos);
  }

  get(key: string) {
    return this.positions.get(key) ?? null;
  }
}

const scrollStore = new ScrollRestorationStore();

export interface PageNavigationOptions extends NavigateOptions {
  scroll?: boolean;
}

export function usePageNavigation(defaultOptions: PageNavigationOptions = {}) {
  const navigate = useNavigate();
  const location = useLocation();

  const finalDefault = {
    scroll: true,
    ...defaultOptions,
  };

  useEffect(() => {
    return () => {
      scrollStore.save(location.key, window.scrollY);
    };
  }, [location.key]);

  const goTo = useCallback(
    (to: To, options: PageNavigationOptions = {}) => {
      const { scroll = finalDefault.scroll, ...navigateOptions } = options;

      navigate(to, navigateOptions);

      requestAnimationFrame(() => {
        if (scroll) {
          window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
          return;
        }

        const previousPos = scrollStore.get(location.key);

        if (previousPos !== null) {
          window.scrollTo({ top: previousPos, left: 0, behavior: "instant" });
          return;
        }

        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
    },
    [navigate, finalDefault.scroll, location.key]
  );

  return goTo;
}
