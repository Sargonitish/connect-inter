import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">{post.title}</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400">{post.excerpt}</p>
      <div className="mt-8 whitespace-pre-line text-sm leading-7 text-slate-800 dark:text-slate-200">
        {post.content}
      </div>
    </article>
  );
}
