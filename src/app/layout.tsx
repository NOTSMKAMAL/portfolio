import type { Metadata } from "next";
import "./theme.css";
import "./diagrams.css";
import "./motion.css";

const title = "SM Asim Kamal, software engineer";
// Vercel sets this at build time to the live domain. Empty everywhere else.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = host ? `https://${host}` : "";
const description = "I build web apps, mobile apps and database systems. Available June 2027 for full-time roles.";

export const metadata: Metadata = { title, description };

// Only a validated preference can override the system. Run before the body paints.
const initialize = `(() => {
  let edition = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const saved = localStorage.getItem('edition');
    if (saved === 'dark' || saved === 'light') edition = saved;
  } catch {}
  document.documentElement.dataset.edition = edition;
  // Remember the last click or keyboard activation while the app bundle loads.
  const remember = event => {
    const button = event.target.closest('.switch button');
    if (button) document.documentElement.dataset.pendingEdition = button.value;
  };
  document.addEventListener('click', remember);
  document.addEventListener('edition-ready', () => document.removeEventListener('click', remember), { once: true });
  const fonts = edition === 'dark'
    ? ['tektur', 'chakrapetch-400', 'chakrapetch-500', 'chakrapetch-600', 'chakrapetch-700']
    : ['ebgaramond', 'ebgaramond-italic', 'archivo', 'syncopate'];
  for (const font of fonts) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.href = '/fonts/' + font + '.woff2';
    link.crossOrigin = 'anonymous';
    document.head.append(link);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.dataset.opening = edition;
    setTimeout(() => document.documentElement.removeAttribute('data-opening'), 1200);
  }
})();`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" id="top" suppressHydrationWarning>
      <head>
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        {siteUrl && <meta property="og:url" content={siteUrl} />}
        <meta property="og:image" content={`${siteUrl}/share.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="og:image:alt" content={title} />
        <script dangerouslySetInnerHTML={{ __html: initialize }} />
        <noscript><style>{".choice { display: none }"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
