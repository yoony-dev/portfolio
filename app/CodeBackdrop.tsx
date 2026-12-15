const lines = [
  "import { Portfolio } from './studio';",
  "import { projects } from './work';",
  "",
  "const developer = {",
  "  name: 'Yoony',",
  "  role: 'Software Developer',",
  "  skills: ['C#', 'Vue', 'Oracle'],",
  "};",
  "",
  "export function PortfolioPage() {",
  "  const work = projects.filter(",
  "    project => project.published",
  "  );",
  "  return <Portfolio items={work} />;",
  "}",
  "",
  "const projects = [",
  "  { name: '유니콩', type: 'Trading' },",
  "  { name: '픽글', type: 'Writing' },",
  "];",
  "",
  "async function loadProjects() {",
  "  const res = await fetch('/api/projects');",
  "  return res.json();",
  "}",
];
function highlight(line: string) {
  return line.split(/('[^']*'|\b(?:const|async|await|import|from|return|export|function)\b|\b\w+(?=\()|[{}<>])/g).map((part,i) =>
    i%2 ? <span key={i} className={part.startsWith("'")?'literal':/^[A-Z]|filter|fetch|json/.test(part)?'method':'keyword'}>{part}</span> : part
  );
}
export default function CodeBackdrop({hero=false}:{hero?:boolean}) {
  const source=hero?lines.slice(2,15):[...lines,...lines];
  return <div aria-hidden="true" className={hero?'editor':'ambient'}>
    {(hero?[0]:[0,1]).map(side=><div className="code" key={side}>
      {source.map((_,i)=>{
        const line=source[(i+side*11)%source.length];
        return <div key={i}><i>{i+1}</i><span className={hero&&i===4?'typing':''}>{highlight(line)}</span></div>
      })}
    </div>)}
  </div>
}
