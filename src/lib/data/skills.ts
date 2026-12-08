const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/${path}.svg`;
const simpleIcon = (slug: string) => `https://cdn.simpleicons.org/${slug}`;

export type SkillInfo = {
  name: string;
  icon: string;
  kind: string;
  by: string;
  year: number;
  about: string;
  uses: string[];
  code: string;
  docs: string;
};

export const skills: SkillInfo[] = [
  { name: 'HTML', icon: devicon('html5/html5-original'), kind: 'Markup language', by: 'Tim Berners-Lee', year: 1993, about: 'The standard markup language that gives web pages their structure and meaning.', uses: ['Page structure', 'Accessible content', 'Forms and media'], code: '<button type="button">\n  Say hello\n</button>', docs: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  { name: 'CSS', icon: devicon('css3/css3-original'), kind: 'Style sheet language', by: 'Håkon Wium Lie and Bert Bos', year: 1996, about: 'Controls how web pages look, from layout and colour to animation across screen sizes.', uses: ['Responsive layouts', 'Animations', 'Design systems'], code: '.card {\n  display: grid;\n  gap: 1rem;\n}', docs: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  { name: 'JavaScript', icon: devicon('javascript/javascript-original'), kind: 'Programming language', by: 'Brendan Eich', year: 1995, about: 'The programming language of the web. It adds behaviour in browsers and also runs on servers.', uses: ['Interactive pages', 'Web apps', 'Servers and tools'], code: 'const greet = (name) => `Hi ${name}`;\nconsole.log(greet("Murali"));', docs: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { name: 'TypeScript', icon: devicon('typescript/typescript-original'), kind: 'Typed language', by: 'Microsoft', year: 2012, about: 'A superset of JavaScript that adds static types, so many mistakes are caught before code runs.', uses: ['Large codebases', 'Safer refactoring', 'Editor autocomplete'], code: 'type User = { name: string };\nconst hi = (u: User) => `Hi ${u.name}`;', docs: 'https://www.typescriptlang.org/docs/' },
  { name: 'Python', icon: devicon('python/python-original'), kind: 'Programming language', by: 'Guido van Rossum', year: 1991, about: 'A readable general purpose language with a very large ecosystem of libraries.', uses: ['Bots and automation', 'APIs', 'Data and AI'], code: 'def greet(name):\n    return f"Hi {name}"', docs: 'https://docs.python.org/3/' },
  { name: 'Go', icon: devicon('go/go-original-wordmark'), kind: 'Compiled language', by: 'Google', year: 2009, about: 'A simple compiled language with built-in support for concurrency.', uses: ['Web services', 'Command line tools', 'Cloud software'], code: 'func greet(name string) string {\n\treturn "Hi " + name\n}', docs: 'https://go.dev/doc/' },
  { name: 'React', icon: devicon('react/react-original'), kind: 'UI library', by: 'Meta', year: 2013, about: 'A library for building user interfaces from reusable components.', uses: ['Single page apps', 'Reusable components', 'Interactive dashboards'], code: 'function Hello({ name }) {\n  return <h1>Hi {name}</h1>;\n}', docs: 'https://react.dev/' },
  { name: 'Node.js', icon: devicon('nodejs/nodejs-original'), kind: 'JavaScript runtime', by: 'Ryan Dahl', year: 2009, about: 'Runs JavaScript outside the browser, built on the V8 engine.', uses: ['APIs', 'Real-time apps', 'Developer tools'], code: 'import { createServer } from "node:http";\ncreateServer((_, res) => res.end("Hi")).listen(3000);', docs: 'https://nodejs.org/docs/latest/api/' },
  { name: 'Next.js', icon: devicon('nextjs/nextjs-original'), kind: 'React framework', by: 'Vercel', year: 2016, about: 'A React framework with routing, server rendering and server code in one project.', uses: ['Full stack apps', 'SEO friendly sites', 'API routes'], code: 'export default function Page() {\n  return <h1>Hello</h1>;\n}', docs: 'https://nextjs.org/docs' },
  { name: 'SvelteKit', icon: simpleIcon('svelte'), kind: 'App framework', by: 'The Svelte team', year: 2022, about: 'The application framework for Svelte, with file based routing and server rendering. Version 1.0 arrived in 2022.', uses: ['Fast websites', 'Full stack apps', 'Static sites'], code: '<script>\n  let count = $state(0);\n</script>\n\n<button onclick={() => count++}>{count}</button>', docs: 'https://svelte.dev/docs/kit' },
  { name: 'Vite', icon: simpleIcon('vite'), kind: 'Build tool', by: 'Evan You', year: 2020, about: 'A frontend build tool with a fast development server and optimised production builds.', uses: ['Instant dev server', 'Hot module replacement', 'Production bundling'], code: 'npm create vite@latest my-app', docs: 'https://vite.dev/guide/' },
  { name: 'MongoDB', icon: devicon('mongodb/mongodb-original'), kind: 'Document database', by: 'MongoDB, Inc.', year: 2009, about: 'A database that stores data as flexible, JSON-like documents.', uses: ['App data', 'Bot storage', 'Flexible schemas'], code: 'db.users.insertOne({ name: "Murali" });', docs: 'https://www.mongodb.com/docs/' },
  { name: 'Vercel', icon: devicon('vercel/vercel-original'), kind: 'Cloud platform', by: 'Guillermo Rauch and team', year: 2015, about: 'A platform for deploying web apps with previews and serverless functions. It was first named ZEIT.', uses: ['Git based deploys', 'Preview links', 'Serverless functions'], code: 'npx vercel --prod', docs: 'https://vercel.com/docs' },
  { name: 'Git', icon: devicon('git/git-original'), kind: 'Version control', by: 'Linus Torvalds', year: 2005, about: 'A distributed system that records the history of your code.', uses: ['Tracking changes', 'Branching', 'Teamwork'], code: 'git add .\ngit commit -m "Add feature"', docs: 'https://git-scm.com/doc' },
  { name: 'GitHub', icon: devicon('github/github-original'), kind: 'Code hosting platform', by: 'Wanstrath, Hyett, Preston-Werner and Chacon', year: 2008, about: 'Hosts Git repositories and adds tools for review, issues and automation.', uses: ['Open source', 'Pull requests', 'Actions workflows'], code: 'git push origin main', docs: 'https://docs.github.com/' },
  { name: 'Figma', icon: devicon('figma/figma-original'), kind: 'Design tool', by: 'Dylan Field and Evan Wallace', year: 2016, about: 'A collaborative tool for designing interfaces and building prototypes.', uses: ['UI design', 'Prototypes', 'Design handoff'], code: 'Frame > Auto layout > Component', docs: 'https://help.figma.com/' },
];
