import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProjectById } from '@/lib/data/projects';
import { AnalysisReport } from '@/components/analysis/analysis-report';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) return { title: '项目未找到' };

  return {
    title: `${project.name} — 项目分析报告`,
    description: project.description || `${project.name} 的 AI 项目分析报告`,
    openGraph: {
      title: `${project.name} — SignalFlow 项目分析`,
      description: project.description || undefined,
    },
  };
}

export default async function AnalysisPage({ params }: PageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return <AnalysisReport project={project} />;
}
