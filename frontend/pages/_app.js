import Head from 'next/head';
import '@fontsource-variable/nunito';
import '../styles/globals.css';
import 'leaflet/dist/leaflet.css';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0a2150" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <title>ClimateSignal AI</title>
      </Head>
      <Component {...pageProps} />
    </>
  );
}
