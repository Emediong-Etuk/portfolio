export function githubAvatarUrl(username: string) {
  return `https://github.com/${username}.png`;
}

/** "https://github.com/Owner/Repo.git/" → "owner/repo", for comparing links. */
export function repoKey(url: string) {
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?github\.com\//, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
}
