import { notFound } from 'next/navigation';
import { isValidCategory } from '@/lib/campaign/paths';
import { EditorWorkspace } from '@/components/EditorWorkspace';

export default async function EditorPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  if (!isValidCategory(category)) {
    notFound();
  }
  return <EditorWorkspace category={category} slug={slug} />;
}
