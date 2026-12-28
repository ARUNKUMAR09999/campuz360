'use client';

import { useEffect, useState } from 'react';
import { CampusLoader } from './CampusLoader';
import { shouldShowCampusLoaderForClick } from '../lib/campus-loader-nav';

const NAV_GIVE_UP_MS = 8000;

export const CampusLoaderGate = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let navWatch = 0;
    let giveUpTimer = 0;

    const hide = () => setVisible(false);
    hide();

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) hide();
    };
    window.addEventListener('pageshow', onPageShow);

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a');
      if (!anchor || !shouldShowCampusLoaderForClick(event, anchor, window.location)) return;

      setVisible(true);
      const from = window.location.href;
      window.clearInterval(navWatch);
      window.clearTimeout(giveUpTimer);
      navWatch = window.setInterval(() => {
        if (window.location.href === from) return;
        window.clearInterval(navWatch);
        hide();
      }, 40);
      giveUpTimer = window.setTimeout(() => {
        window.clearInterval(navWatch);
        if (window.location.href === from) hide();
      }, NAV_GIVE_UP_MS);
    };
    document.addEventListener('click', onClick, true);

    return () => {
      window.clearInterval(navWatch);
      window.clearTimeout(giveUpTimer);
      window.removeEventListener('pageshow', onPageShow);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  return (
    <>
      <noscript>
        <style>{`[data-campus-loader-gate]{display:none!important}`}</style>
      </noscript>
      {visible ? (
        <div data-campus-loader-gate="">
          <CampusLoader overlay />
        </div>
      ) : null}
    </>
  );
};
