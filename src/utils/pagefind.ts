interface Pagefind {
  search(term: string): Promise<{
    results: Array<{
      data(): Promise<{
        url: string;
        excerpt: string;
        meta: { title?: string };
      }>;
    }>;
  }>;
}

const indexPath = "/pagefind/pagefind.js";
let index: Promise<Pagefind> | undefined;

export function getPagefind() {
  index ??= import(/* @vite-ignore */ indexPath).catch(error => {
    index = undefined;
    throw error;
  });
  return index;
}
