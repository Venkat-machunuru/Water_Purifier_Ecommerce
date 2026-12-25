import React from 'react';
import { CatalogFeed } from '@/components/CatalogFeed';
import { useAuth } from '@/context/AuthContext';

export default function DealerCatalogScreen() {
  const { profile } = useAuth();
  return <CatalogFeed mode="dealer" businessName={profile?.businessName} />;
}
