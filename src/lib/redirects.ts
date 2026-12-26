import "server-only";

import { prisma } from "@/lib/prisma";

/**
 * Keeps an old public address working. Rows that pointed at the old address are
 * moved to the new one, so a visitor never goes through two redirects.
 *
 * Returns a warning instead of throwing: the save itself has already happened.
 */
export async function addRedirect(
  fromPath: string,
  toPath: string
): Promise<string | undefined> {
  if (fromPath === toPath) return undefined;
  try {
    await prisma.$transaction([
      // `toPath` is a live page now, so it must not redirect anywhere itself.
      prisma.slugRedirect.deleteMany({ where: { fromPath: toPath } }),
      prisma.slugRedirect.updateMany({
        where: { toPath: fromPath },
        data: { toPath },
      }),
      prisma.slugRedirect.upsert({
        where: { fromPath },
        create: { fromPath, toPath },
        update: { toPath },
      }),
    ]);
    return undefined;
  } catch (error) {
    console.error("[redirects] could not save", fromPath, toPath, error);
    return `Saved, but no redirect was created. ${fromPath} will show “page not found” until one is added.`;
  }
}

export const joinWarnings = (...warnings: (string | undefined)[]) =>
  warnings.filter(Boolean).join(" ") || undefined;
