class SiteTheme {
  dark = $state(false);

  watch = () => {
    const root = document.documentElement;
    const read = () => {
      this.dark = root.classList.contains('dark');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  };
}

export const siteTheme = new SiteTheme();
