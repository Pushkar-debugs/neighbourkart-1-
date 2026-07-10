const typography = {
  fontPrimary: 'var(--font-primary)',
  fontHeading: 'var(--font-heading)',
  fontNumbers: 'var(--font-numbers)',

  sizes: {
    displayXL: 'var(--display-xl-size)',
    displayLG: 'var(--display-lg-size)',
    h1: 'var(--h1-size)',
    h2: 'var(--h2-size)',
    h3: 'var(--h3-size)',
    h4: 'var(--h4-size)',
    h5: 'var(--h5-size)',

    bodyLarge: 'var(--body-large)',
    body: 'var(--body-size)',
    small: 'var(--body-small)',
    caption: 'var(--caption-size)',
    button: 'var(--button-size)'
  },

  leading: {
    tight: 'var(--leading-tight)',
    snug: 'var(--leading-snug)',
    normal: 'var(--leading-normal)',
    relaxed: 'var(--leading-relaxed)'
  }
} as const;

export default typography;
