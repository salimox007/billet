import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'EVENTIX - Billetterie en Ligne',
  description: 'Plateforme de billetterie pour événements et concerts',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body style={{
        margin: 0,
        padding: 0,
        fontFamily: 'Arial, sans-serif',
      }}>
        {children}
      </body>
    </html>
  );
}
