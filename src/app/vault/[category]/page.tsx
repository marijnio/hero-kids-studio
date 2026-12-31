import { notFound } from 'next/navigation';
import { isEntityCategory } from '@/lib/campaign/paths';
import { VaultClient } from '@/components/VaultClient';

export default async function VaultPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!isEntityCategory(category)) {
    notFound();
  }
  return <VaultClient category={category} />;
}
