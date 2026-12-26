import { Sounds } from '../components/sounds';
import './globals.css';

export const metadata = {
  metadataBase: new URL('https://hearmotion.pages.dev'),
  openGraph: { siteName: 'hearmotion', type: 'website' },
  title: { default: 'hearmotion: sound that follows your animation', template: '%s · hearmotion' },
  description: 'A sound library for your product. Sounds that follow your animations, frame by frame. One file, no audio files, no dependencies.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Before the first paint, so a saved theme never flashes */}
        <script dangerouslySetInnerHTML={{ __html: "try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}" }} />
      </head>
      <body>
        {children}
        <Sounds />
      </body>
    </html>
  );
}
