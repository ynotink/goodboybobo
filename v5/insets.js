// WKWebView can leave either env() probe at zero for the entire session.
// Use screen points for model size, viewport orientation for the current layout.
window.GBBInsets = function (measuredTop, measuredBottom) {
  const height = Math.max(screen.width, screen.height);
  const portraitPhone =
    innerHeight > innerWidth &&
    height >= 812 &&
    (navigator.platform === 'iPhone' || /\biPhone\b/i.test(navigator.userAgent));
  const fallbackTop = portraitPhone && measuredTop === 0;
  const fallbackBottom = portraitPhone && measuredBottom === 0;
  // 402x874 and 440x956 have a taller Island inset than 393x852 and 430x932.
  const estimate =
    height === 874 || height >= 956 ? 62 : height === 852 || height === 912 || height >= 932 ? 59 : 47;
  return {
    measuredTop,
    measuredBottom,
    fallbackTop,
    fallbackBottom,
    top: fallbackTop ? estimate : measuredTop,
    bottom: fallbackBottom ? 34 : measuredBottom,
  };
};
