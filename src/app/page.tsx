import Navbar from "@/components/Navbar";
import ContactForm from "@/components/ContactForm";

const skills = [
  "Java", "Python / Django", "React.js", "Next.js", "TypeScript", "Flutter",
  "Firebase", "MongoDB", "Data Analysis", "System Design", "Networking", "IT Support",
];

const projects = [
  { title: "My Deliveries", desc: "Final-year software development project: a delivery management system.", tag: "Software Project" },
  { title: "Right Path Schools Website", desc: "Client website built with Next.js, TypeScript and Tailwind, including virtual science labs.", tag: "Next.js" },
  { title: "More in my portfolio", desc: "Web apps, mobile apps and systems I have built as a freelance developer.", tag: "Portfolio", href: "https://bensonke.vercel.app" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6">
        {/* HERO */}
        <section id="home" className="flex min-h-screen flex-col justify-center pt-24">
          <p className="mb-4 font-mono text-sky-400">&gt; hello_world();</p>
          <h1 className="text-5xl font-extrabold leading-tight md:text-7xl">
            Hi, I&apos;m <span className="grad-text">Benson Okoth</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            Software developer, data analyst and IT specialist based in Nairobi. I build web apps,
            mobile apps and reliable systems.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="https://bensonke.vercel.app" target="_blank" rel="noopener noreferrer" className="grad-bg glow rounded-full px-8 py-3 font-semibold text-white transition">
              View Portfolio
            </a>
            <a href="#contact" className="glass glow rounded-full px-8 py-3 font-semibold text-slate-100 transition">
              Contact Me
            </a>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="py-24">
          <h2 className="mb-6 text-3xl font-bold"><span className="grad-text">About</span> Me</h2>
          <div className="glass rounded-2xl p-8 text-slate-300 leading-relaxed">
            I hold a BSc in Information Technology from Kaimosi Friends University and have worked as a
            freelance web and software developer since 2022. Beyond development, I handle IT support,
            hardware and software troubleshooting, and networking, so I can take a system from idea to
            running in the real world.
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="py-24">
          <h2 className="mb-8 text-3xl font-bold">Tech <span className="grad-text">Stack</span></h2>
          <div className="flex flex-wrap gap-3">
            {skills.map((s) => (
              <span key={s} className="glass glow rounded-full px-5 py-2 font-mono text-sm text-sky-200 transition">
                {s}
              </span>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="py-24">
          <h2 className="mb-8 text-3xl font-bold">Featured <span className="grad-text">Projects</span></h2>
          <div className="grid gap-6 md:grid-cols-3">
            {projects.map((p) => {
              const card = (
                <div className="glass glow h-full rounded-2xl p-6 transition hover:-translate-y-1">
                  <span className="font-mono text-xs text-purple-300">{p.tag}</span>
                  <h3 className="mt-2 text-xl font-semibold">{p.title}</h3>
                  <p className="mt-3 text-sm text-slate-400">{p.desc}</p>
                </div>
              );
              return p.href ? (
                <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer">{card}</a>
              ) : (
                <div key={p.title}>{card}</div>
              );
            })}
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="py-24">
          <h2 className="mb-8 text-center text-3xl font-bold">Get in <span className="grad-text">Touch</span></h2>
          <ContactForm />
        </section>
      </main>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
        © 2026 Benson Okoth. Built with Next.js, TypeScript and MongoDB.
      </footer>
    </>
  );
}