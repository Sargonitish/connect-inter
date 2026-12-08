import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Engineering & Product Blog</h1>
      {posts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed p-12 text-center text-sm text-slate-500">
          No articles published yet. Publish blog posts from the Super Admin Content Manager.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="rounded-2xl border bg-white p-6 hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-bold">{post.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
