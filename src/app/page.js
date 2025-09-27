'use client';

import SimpleSymptomChecker from '../components/SimpleSymptomChecker';
import AuthProvider from '../contexts/AuthContext';

export default function Home() {
  return (
    <AuthProvider>
      <SimpleSymptomChecker />
    </AuthProvider>
  );
}
