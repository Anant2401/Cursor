/** Sets each lastmod in sitemap.xml to the real last change of that page in git. Commit page changes first, then run this. */
const fs = require("fs"), path = require("path"), cp = require("child_process"), R = path.join(__dirname, ".."), F = path.join(R, "sitemap.xml"); let n = 0;
const s = fs.readFileSync(F, "utf8").replace(/<loc>https:\/\/pehchaancareers\.in\/([^<]*)<\/loc>(\s*)<lastmod>([^<]*)<\/lastmod>/g, (a, p, sp, old) => {
  const d = cp.execSync(`git log -1 --format=%cI -- "${!p || p.endsWith("/") ? p + "index.html" : p}"`, { cwd: R }).toString().trim(); if (!d || d === old) return a; n++;
  return `<loc>https://pehchaancareers.in/${p}</loc>${sp}<lastmod>${d}</lastmod>`;
});
fs.writeFileSync(F, s); console.log(n + " dates updated");
