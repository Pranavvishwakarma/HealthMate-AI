import React from 'react';
import Head from 'next/head';
import { Inter } from 'next/font/google';
import '../app/globals.css';
import ErrorBoundary from '../components/ErrorBoundary';
import { AuthProvider } from '../contexts/AuthContext';

// Performance monitoring
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Log performance metrics in development
  window.addEventListener('load', () => {
    setTimeout(() => {
      const perfData = performance.getEntriesByType('navigation')[0];
      console.log('Page Load Performance:', {
        'DOM Content Loaded': perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
        'Load Complete': perfData.loadEventEnd - perfData.loadEventStart,
        'Total Load Time': perfData.loadEventEnd - perfData.fetchStart,
      });
    }, 0);
  });
}

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>HealthMate AI - Smart Symptom Checker</title>
        <meta name="description" content="AI-powered symptom checker and health assistant" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#3B82F6" />
        
        {/* Preload critical resources */}
        <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossOrigin="" />
        
        {/* PWA manifest */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {/* Open Graph */}
        <meta property="og:title" content="HealthMate AI - Smart Symptom Checker" />
        <meta property="og:description" content="AI-powered symptom checker and health assistant" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/og-image.png" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="HealthMate AI - Smart Symptom Checker" />
        <meta name="twitter:description" content="AI-powered symptom checker and health assistant" />
        <meta name="twitter:image" content="/twitter-image.png" />
      </Head>
      
      <AuthProvider>
        <ErrorBoundary>
          <Component {...pageProps} />
        </ErrorBoundary>
      </AuthProvider>
    </>
  );
}

export default MyApp;