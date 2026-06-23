const fs = require('fs');
const files = fs.readdirSync('app/components/page/workpage').map(f => 'app/components/page/workpage/' + f);
files.push('app/components/page/works.tsx');

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let content = fs.readFileSync(file, 'utf8');
  
  if (file !== 'app/components/page/works.tsx') {
    if (!content.includes('useTransitionContext')) {
      content = content.replace(
        'import { motion',
        'import { useTransitionContext } from "@/app/components/frontweb/TransitionContext";\nimport { motion'
      );
    }
    const functionMatch = content.match(/export default function ([A-Za-z0-9_]+)\(\) {/);
    if (functionMatch) {
      if (!content.includes('const { navigate } = useTransitionContext();')) {
        content = content.replace(
          functionMatch[0],
          functionMatch[0] + '\n  const { navigate } = useTransitionContext();'
        );
      }
    }
    content = content.replace(
      /<Link href="(\/work\/[^"]+)">\s*<section className="([^"]+)">/g,
      '<section onClick={() => navigate("$1")} className="$2">'
    );
    content = content.replace(/<\/section>\s*<\/Link>/g, '</section>');
  } else {
    if (!content.includes('useTransitionContext')) {
      content = content.replace(
        'import { motion',
        'import { useTransitionContext } from "@/app/components/frontweb/TransitionContext";\nimport { motion'
      );
    }
    const functionMatch = content.match(/function RecentImmersiveList\(\) {/);
    if (functionMatch && !content.includes('const { navigate } = useTransitionContext();')) {
       content = content.replace(
          functionMatch[0],
          functionMatch[0] + '\n  const { navigate } = useTransitionContext();'
       );
    }
    content = content.replace(
      /<Link\s+key=\{p\.id\}\s+href=\{p\.href\}\s+className="([^"]+)"/g,
      '<div key={p.id} onClick={() => navigate(p.href)} className="$1 cursor-pointer"'
    );
    content = content.replace(/<\/Link>/g, '</div>');
  }

  fs.writeFileSync(file, content, 'utf8');
}
console.log('Done');
