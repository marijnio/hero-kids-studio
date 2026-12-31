import { MapPinboardClient } from '@/components/MapPinboardClient';

export default async function MapDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <MapPinboardClient slug={slug} />;
}
