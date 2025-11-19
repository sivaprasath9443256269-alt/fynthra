import React, { useEffect, useRef, useState } from 'react';

const SparkSVG = () => (
    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
                <radialGradient id="g1" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="var(--peach)" stopOpacity="0.28" />
                    <stop offset="50%" stopColor="var(--accent-1)" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.06" />
                </radialGradient>
      </defs>
      <rect x="0" y="0" width="160" height="160" rx="18" fill="url(#g1)" />
    </svg>
);

type HeroProps = {
  title?: string;
  subtitle?: string;
  emoji?: string;
  cta?: { label: string; href?: string };
        showMedia?: boolean;
        showCtas?: boolean;
        showProjectedCard?: boolean;
        showCopy?: boolean;
};

const Hero: React.FC<HeroProps> = ({
    title = 'Invest with confidence — personalized strategies, crystal clear outcomes.',
    subtitle = 'We combine human expertise with intuitive tools to help you build, protect, and grow your wealth over time.',
    emoji = '✨',
    cta,
    showMedia = true,
    showCtas = true,
    showProjectedCard = true,
    showCopy = true,
}) => {
    // Lightweight GIF for default display (bandwidth-friendly). Replace with a local optimized GIF at /public/media/hero.gif
    const gifFallback = 'https://www.bing.com/th/id/OGC.bfbe562cdb79724fee53b799aceec724?o=7&pid=1.7&rm=3&rurl=https%3a%2f%2fgifdb.com%2fimages%2fhigh%2fai-finger-print-recognition-zl4ku51ojamo22k9.gif&ehk=N1cv4IXiOcMlQb%2bYWzbnpGkeJzn0nlB9%2b51NXpgoUbQ%3d';
    // Higher-quality MP4 (will be lazy-loaded on wide screens when hero is visible)
    const mp4Src = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBw8PDw4PDw0NEA0PDQ0ODQ8PDg8ODw0NFREWFhURFRUYHiggGBonGxUVITEhJSkrLi4vFx8zODMsNygtLisBCgoKDg0OGg8QGDIiHh0vKy4vLS8rLS0rKy8uLTUvLTcwNSstKy0rLS0tKystKy0tLS0tLS0tLS0tKystKzctK//AABEIAMIBAwMBIgACEQEDEQH/xAAcAAEAAwEBAQEBAAAAAAAAAAAAAQIFBgcEAwj/xABLEAACAQICBgcEBAkICwAAAAAAAQIDEQQSBQYhMUFRBxMUUmFxkSKBktEyU4KhMzRCVGKxssHCFyNzdJOis/AVFjVDY3KjtMPS8f/EABoBAQEAAwEBAAAAAAAAAAAAAAABAgMEBQb/xAApEQEAAgIBBAIABQUAAAAAAAAAAQIDERIEEyExQVEUIjJhsSMzcZGh/9oADAMBAAIRAxEAPwDHRIQPefNAAAAAAAAAAAAAAAAAAAgBgAQySGBUqy7KyIyVZQuVZFVZVlmVZGUKMhkshkVVlC5UxWFZFS7KEZIAAVsokgk3uUAAAAAAAAAAAAAAAAAAAgkgAGABVlWWZVkZKlWWKsiqsqWZUiwqyrLMqyMlSpYqzFYQyhdlCMkAAK2QAb3KkEEgAfpCnc0MFomrWajTpylJ8Em2SbRHtlFZn0y7A7TDah1ntq1KdLwbc5ekdn3n0/6h0fzuV/Cgv/c1T1GOPlujpcs/DggdvX1DVv5vFpvlOk4L1TkYOk9WcVh05Sp54La503nilzdtqXmkZVzUt6ljfp8lfMwxgAbGkAAAAACAwAADAqyrLMrIjJUqyxVkVVlWWZVkZQqyrJZDIqpVlipisIZQuyhGSAAFbIAN7lC0EVNzVPQ7xddRd1Sgs9WXKC5eL3LzJa0VjcsqVm0xENjVHVeWJtOd40U99tsnyj8z0zBYClQhkpwUY8ecvFvifJga0IWjGOWnGKjBLdGK/wA7z6p42P5KbfojycuS15/Z7eHDXHH7qaQjHKtivfZbkZcj6MRVb2v5JHyOvDvw+JGMRptlc/Osna63ramtjLRmnukn5NMtbwKjltN6v08QnKmo0sRvullp1XykuD8V7zha9GVOUoTi4zi7Si9jTPU5bG0+DaMPWnRHX0nVgv5+lG+zfVpLfHxa3r3o7MObU8Z9PP6jp4mOVfbhAAdjzgAgAAABDJKsKgqyzKkVDKMsypFQyrJZWRGUKkMkqyKhlSWVMWUIkVLSKkVAACthH04LCTrTjTpxcpzdoxW9s+VHZ9GiXX152WaOHk4vk3OCb9GzZkvxrMtWKnO8VXXR9XSWevQhJr6N6kre9RsdFq7o2GFw7pxnGcpzcqk45kmlsjFXS2b37zRxuJllnNu7jCUlyVk2c5rrWlhtEYtwbUo4VUlJOzTqONNyT5+02edfNe0amXrY+npSd1hwWuXSbXnUnR0dUVLDwbi8SlGVSu1vcL3UYcna737DiMRp3HVL9ZpDHzvwli67XpmsfAkDmmXTpFVZ3ebc5c5yc36sp1MO5H0RdST3NPyJIr8+oh3I+iPqoYytT/B4jEU7burr1YJejPxIUlzXqBtYHWvSVCSlDH4mW1Nxr1HiIS8Gql9nk0et6ka1x0jSbcVTxNFxVamneO36NSHHK7PZwaa27G/CzqOjTFSp6Uw8VurRr0ZrnHq3NffTiZ0tO9MbR4elYnUqVSpVlSrUYQc80ITzpxjJXtsi1a917jmdK6Mq4Wp1dWNna8WneM484vieoYZ+0vGEk/syVv22c50iJdVQ2K6rNJ8UnCV1/dXod+LNabRWXm9R01IpNquFAB2POACADKkshhUNlQQ2RUMqySGRkgoyzKGKhVksqSVRIqSyGRkqyAQyKAAK1kzsujiVqmKfLCy/xKZxR0+omOhTr1ISaXXUZUoN7Fnzwkl78rXm0ZZo3SWOCdZI27fGYhulVVltpVFs8Ysx+kx30RjXzhQf/Xpms1wfkzP1gwM8XovE4aCzVpYeUaa4zrUmnGPvlBeqPNtHh69Z8v56Oq0DoyEacak4xlUmlOLbxC6tcLZae+z5s5RO52ug8WqtGFnLPCMYTiu2ScWlZP2G0r2L00RNvLV1k2inj/j6MZhqdZWqRUtjSbqYyUoeKvTdmcTjMO6VSdNu+WVr7dq3p7Unua4I72csqcpOaik3JtaQSSW9tnDaTxKq1qlRXyyl7N3J+ykkn7Tb4cTb1URqJ+WnoZncx501NXdGwmnVqRjJXcYQl1ttm+TyQd+S289m46GtThOOScYyh3ZVMZKPo6ZkarYtOm6N2pxcpRSeJblB7W0qbtsb5cUbtn/xPh0gbcERwjWmjqbW7k7349OI0zgVQq5Y/Qks0Pp7FxjeUYt2fhusaXR//tXA/wBJW/7eqfJrHjI1aqUXmjTjlveq7yvttnbfJcNxtdFujpVtIxq2eTC06lWT4Kc4unCPm80n9hnFaI7nj7enjmZxxNvens8KmWUbW+jU/XA53XyblRpN/Xr9iZ9esukFhsPWqJ2koZIbbPO9rt7spl664mPV0Kd71HJVWuUcrV35t/czpwx+eHN1E/05cmCCLnoPJSyGwRcA2VYbIIoVbDZBFGVDZVsjKENkAhkVDKskqzFQrIkqyMkEEkBQAAaaYKFkza0Pvp6ZxUUksTWst3tt/rOs1H006kqlCtUcpzfWUpye1zSs4+iT9zOFL0qkoSUotxlFqUWnZpp3TRhfHFo02Y8tqWidum1z6NFi6s8TgqlKjiKjc61CrmjQrTb21ISim4N7W1Zpvu8eMq9G+maTUoYWM5LapUcVhm15Xmmes6s6xQxcVCbUcTFe1HcqiX5cP3rh5G63bfu58TzLY5rOpezTJF67j0/n/H6qaalbrtH46eXdal1iT5rJdX8Smj9WqyUu1aK0+5X9js2Cnltb8rPD9R79UxCW5Xfoj551G97EVne5SZjXGPH+HgK1T0jOT6vReksuZ5OswlaElG+y7cUr+Roy1Q07VioSwWJcOVWrh6Sfnnmm/ee1EqI4a+V5RPx6eQYHou0hOS66eEw9P8qTrRrzS/RhSvd+Da8z0jROi8LorCShTzZIfzlapK3W4iq9ibtsu9kVFbF6t67aSbbUYxV5TlsUUefa4ay9bLqaDeSDdnxz7s7/AEuCXDzey1rFfKWtMxqGXpjSNTEVFTnNyUZyqTV7xhJu+SPgt3/wrUqOTcpScpN3cpNtt+Le8+bC0cq2/Se/w8D9rno4acY3PuXk9Rki1tR6hJBDZFza0JbIIDYAq2GyCKENhsqRRsqw2QRkFWS2VIIbKk3IIyQ2VJZBFQAGFLgqANFMkoTc2NOl7kplLklR+kJuLUotxkmnFptNPmnwOs0Vrk0lDFwc+CrU7Z/tR3S81b3nHk3MbUi3tnTJak7rL1fAaRoV/wABXp1Ha+S+WaXNwlt4n1STW9W8Wth53qfHEOvUlhqdGc1QmrV5VIUn7cPZzxTtLls5mhrNhNK4lU1/o9Uerc80qOPpVYzva30lCS4nDlrFLaengvOSvKXV1cdSh9KrTj9qN/RbTF0jrjhKV8snVnyjsXve/wDUcnDU7SFT8J1cFvfWVs7t4KOa795jwwsVvu3xW6z5NEpS1/ULky0x/qaWmdZsTi/YTyU+EIbF5v8Az7zPoYdR2vbL7kfrFJbErLwJudWPBFfM+ZcOXqZvGo8Qkgi4ub3KkXK3ICrNlQQ2BJVsXIbIy0FWw2QRQhsNlSAVbJbKkZQkrJktlCKEEkBQhksqAABFfamSmVNfV7V+tjpTVOVOEKai6lSo3ljmvaKSTcpOz2eHAzmYiNy1xWZnUMsm52f8nVT8+w/9lW+RaPR3Uur46ha6valWbS8Nhh3qff8ALZ+HyfX8OX0Vo2rip5KUd1s85O0Kae5yf7t7PQ9Caj0aaU6kOunxnX9mkn+jT4/aNnROiKGFioUpxyRs43jNyzW9pvZtb5+7caM5J76y+GfyObJntbxHiHZi6atfNvMvjq4VpJRqpJblCGWC9x89WjNK8pxa8pfM0XGP1sfhn8j56uHzb60LcEoVPkaY26Z0+KOzbn+GG31b/cfJpHBUcR+FpU6myyco5ZrxU47V7jU7DH66HwVPkOwx+uh8FT5GcTrywmNxqXnumdVJU054ZyqQV26UrOrFfotbJ+S2+DOYPaewR+uh8FT5HOab1JhXkqlPE06dVt9beFVxnylsWx8+e/fv6Mef4s48vS/NP9POQdn/ACeVPz7D/wBlW+R+WJ6P8RGLdPE4erNJtU0qlOU/CLkrX5J2Nvep9tH4fJ9OQuLlRc2NWk3IuQ2RcCWyoIuRUkNkNkEAhshsgjIDYbKtkVDAICgBDYAgAigIAH13O76MK/43T/oai/vJ/qicEmdT0c18uNcb7KmHqRtzknGS+5SGTzWVwzq8PTgAcb0QAAAAAAAAAACJzUU5PdFOT8ltJM3WWv1eCxUr2fUVIp8pSWVfe0WI3OkmdRt5BOo5Nye+Tcn5t3KkC53vJSRci5BBNyBcq2RVmyrYICpIbIbKkUbAICgBDYBsgAAQGwRQEEgfua+qdfq8fhJXsnWUH9tOH8RjXP1oV+rnCot9OcJrzi0/3FnzGkidTt7sApJpNbmrryYOJ6YAADZ+HbqP11L44n61YZoyj3oyj6qxgYitCdGnSVNqrCykmlDLZe1tfMDcp4qnJ2jUhJ8lJNn6mZQq06tWl1cGlSjNt5cqV1ZRNMAAABzXSHXy4GUeNWtSh6PP/AdKcN0o4i0cLS5zq1H9lRiv2mZ44/NDXmnVJcECtyDrebpa5FyAFSQQ2RcirNlWyAABACgBDYBsgAAQ2GwRQgAKAAD9QanZ4dxeg7PDuL0NnCWnuQ9Y1dxHW4PCz4yw9LN/zKKT+9M0DB1HqJ4KEV/u51YeXtZv4jeOG0atMPUx25ViQAGLMLZnzfqVAEtkAAAAAPMukrEZsZCHCnh4fFKUm/uynpp5brVlqY3EyaTtNQ+CKj+5m7DXdnN1VuNHMXIuafUQ7qHUQ7qOrg4OcMu5FzV6iHdQ6iHdQ4SvchlA1Ozw7i9B2eHcj6DhJ3IZQNXs8O4h2eHcQ4SdyGULmr2eHcj6Ds8O5H0HCTuQySDX7NDuR9B2aHcj6DhJ3IZBFzY7NDuR9B2aHcj6DhJ3IY5Bs9mh3I+g7NT7kfQcJXuwxgbPZqfcj6Ds1PuR9Bwk7sMYGz2an3I+gHCTuw/UAGxod30ffi9b+sf+OB1ABwZf1y9fp/7cAANTcAAAAAAAAk8k0n+MYj+sV/8AEkAdXTe5cXW+ofMADqeeAAAAAAAAAAAAAAAAAAAAAAAA/9k='; // recommend placing a local optimized mp4 in public/media/

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

    useEffect(() => {
        // Only attempt to load video on sufficiently large screens
        const largeScreen = window.matchMedia('(min-width: 520px)').matches;
        if (!largeScreen) return; // keep gif-only on small screens

        const obs = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setShouldLoadVideo(true);
                    obs.disconnect();
                }
            });
        }, { rootMargin: '200px' });

        if (wrapperRef.current) obs.observe(wrapperRef.current);
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        if (!shouldLoadVideo || !videoRef.current) return;
        const v = videoRef.current;
        // Set source and load; using a local path helps performance
        v.onloadeddata = () => {
            setVideoLoaded(true);
            setTimeout(()=> setShowShimmer(false), 260); // small delay for smoothness
        };
        v.src = mp4Src;
        v.load();
    }, [shouldLoadVideo]);

    // Shimmer state while video is initializing
    const [showShimmer, setShowShimmer] = useState(true);

    // Prefetch on first scroll to improve perceived load time for users who start scrolling
    useEffect(() => {
        const largeScreen = window.matchMedia('(min-width: 520px)').matches;
        if (!largeScreen) return;
        let prefetched = false;
        const onScroll = () => {
            if (prefetched) return;
            prefetched = true;
            // Kick off a fetch of the mp4 to warm the cache
            fetch(mp4Src, { method: 'GET', mode: 'no-cors' }).catch(()=>{});
            window.removeEventListener('scroll', onScroll);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <section id="home" className="hero">
            <div className="container hero-inner">
                {showCopy && (
                  <div className="hero-copy">
                      <h1>{emoji} {title}</h1>
                      <p>{subtitle}</p>
                                          {showCtas && (
                                              <div className="hero-ctas">
                                                  {cta ? (
                                                      <a className="btn primary" href={cta.href || '/contact'}>{cta.label}</a>
                                                  ) : (
                                                      <>
                                                          <a className="btn primary" href="/contact">Try the Calculator</a>
                                                          <a className="btn" href="/contact">Schedule a 15‑min Call</a>
                                                      </>
                                                  )}
                                              </div>
                                          )}
                  </div>
                )}

                                {showMedia && (
                                    <div className="hero-media" aria-hidden ref={wrapperRef}>
                    <div className="video-wrapper">
                        {/* Video element: starts without src and will be filled when in view on wide screens */}
                        <video ref={videoRef} className={`hero-video ${videoLoaded ? 'visible' : 'hidden'}`} autoPlay muted loop playsInline preload="none" poster="">
                            {/* source is set dynamically to avoid preloading */}
                        </video>
                        {/* Shimmer shown until video is ready */}
                        {showShimmer && <div className="shimmer" />}

                        {/* GIF fallback shown by default; CSS will hide it when videoLoaded=true */}
                        <img className={`hero-gif-fallback ${videoLoaded ? 'hidden' : 'visible'}`} src={gifFallback} alt="animation fallback" />

                        <div className="hero-overlay" />

                                                {/* projected card removed per UX request */}
                    </div>
                                    </div>
                                )}
            </div>
        </section>
    );
};

export default Hero;
