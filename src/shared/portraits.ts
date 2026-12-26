/**
 * The folder at the top of the repository that holds portraits. On install and update Lumiverse copies it into the
 * extension's storage (`storage_seed_files` in spindle.json), which is how the backend can tell what is in it.
 */
export const FOLDER = "portraits";
const PICTURE = /\.(png|jpe?g|webp|avif)$/i;
export const isPicture = (path: string) => path.startsWith(`${FOLDER}/`) && PICTURE.test(path) && !path.split("/").includes("..");

/** "portraits/Naruto_Uzumaki (Part I).png" is "Naruto Uzumaki (Part I)", and one in "stand-ins" is "Stand-ins/…". */
export const nameOf = (path: string) => path.slice(FOLDER.length + 1).replace(PICTURE, "").normalize("NFC").replace(/_/g, " ").replace(/^stand[- ]?ins\//i, "Stand-ins/");
export const mimeOf = (path: string) => `image/${PICTURE.exec(path)![1]!.toLowerCase().replace("jpg", "jpeg")}`;

/** Every picture in the folder and the folders inside it. A listing may start at the folder or at the storage, and may or may not look inside folders, so any of these will do. */
export async function picturesIn(list: (dir: string) => Promise<string[]>): Promise<string[]> {
  const found = new Set<string>(), seen = new Set<string>();
  const look = async (dir: string, depth: number): Promise<void> => {
    if (seen.has(dir)) return;
    seen.add(dir);
    const inside: string[] = [];
    const names = (await list(dir).catch(() => [] as string[])).map((p) => p.replaceAll("\\", "/").replace(/^(?:\.?\/)+|\/+$/g, "")), whole = names.some((p) => p.startsWith(`${FOLDER}/`));
    for (const p of names) {
      const path = whole ? p : `${dir}/${p}`;
      if (isPicture(path)) found.add(path);
      else if (depth < 2 && path.startsWith(`${dir}/`) && !/\.\w{1,8}$/.test(path)) inside.push(path);
    }
    await Promise.all(inside.map((d) => look(d, depth + 1)));
  };
  await look(FOLDER, 0);
  return [...found].sort();
}
