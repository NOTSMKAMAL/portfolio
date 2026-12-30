import { existsSync } from "node:fs";
import Image from "next/image";
import { Edition } from "../components/Edition";
import { Features, Fridgy, JobFlow, Orders, Soccer } from "../components/Diagrams";
import { Screenshot } from "../components/Screenshot";
import { email, jobs, profiles, projects, skills } from "../data/portfolio";

const sections = ["Projects", "Experience", "Education", "Skills", "Contact"];

function Rings({ count }: { count: number }) {
  return <div className="rings" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => <i key={i} />)}
  </div>;
}

function Masthead() {
  return <header>
    <div className="mast">
      <div className="nameplate">
        <span>SOFTWARE ENGINEER</span>
        <h1>ASIM KAMAL<span aria-hidden="true" className="blocks">
          {Array.from({ length: 36 }, (_, i) =>
            <i key={i} style={{ animationDelay: (250 + (i * 17 % 36) * 14) + "ms" }} />)}
        </span></h1>
        <em>Web apps, mobile apps and database systems</em>
      </div>
      <Rings count={7} />
      <div className="edges" aria-hidden="true"><i /><i /><i /><i /></div>
    </div>
    <div className="date"><em>Available for full-time roles</em><b>June 2027</b></div>
    <Edition />
  </header>;
}

function Profile() {
  const photos = [1, 2, 3].map(density => `/photo-${density}x.webp`);
  const hasPortrait = photos.every(path => existsSync(`public${path}`));
  return <section className="profile">
    <div className="intro">
      <div className="identity">
        <div className="photo">{hasPortrait
          ? <picture>
              <source type="image/webp" srcSet={photos.map((path, i) => `${path} ${i + 1}x`).join(", ")} />
              <Image src={photos[0]} alt="SM Asim Kamal" width={128} height={152} loading="eager" />
            </picture>
          : "Photo"}</div>
        <h2>SM Asim Kamal, software engineer</h2>
      </div>
      <p>I build web apps, mobile apps and database systems. <span className="availability"><span>Available June 2027</span> for full-time roles<span>.</span></span></p>
    </div>
    <a className="email highlight" href={`mailto:${email}`}>Email me</a>
    <div className="profiles">{Object.entries(profiles).map(([label, url]) =>
      <a href={url} key={url}>{label}</a>)}</div>
  </section>;
}

function Tech({ text }: { text: string }) {
  const [before, after] = text.split("PL/pgSQL");
  return <>{before}{after !== undefined && <><span className="atomic">PL/pgSQL</span>{after}</>}</>;
}

const diagrams = [Soccer, Orders, Fridgy, Features];

function Projects() {
  return <section id="projects" aria-label="Projects">
    {projects.map((project, i) => {
      const Diagram = diagrams[i];
      return <article className={project.id} key={project.id}>
        <div className="story">
          <div className="strip"><b>{project.kind}</b><span>Project {i + 1} of 4</span></div>
          <div className="row">
            <div className="copy">
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <div className="result">
                {i === 0 && <div className="percent">59%<span aria-hidden="true">59%</span><span aria-hidden="true">59%</span></div>}
                <strong>{project.result}</strong>
              </div>
              <div className="tech"><Tech text={project.tech} />{project.credit && <p>{project.credit}</p>}</div>
              <div className="actions">
                {project.live && <a href={project.live}>Open the live app</a>}
                <a href={project.code}>{project.id === "fridgy" ? "View code" : "View code on GitHub"}</a>
              </div>
            </div>
            <Diagram />
            {project.id === "rxstock" && <figure><Screenshot name="rxstock-inventory" /></figure>}
            {project.id === "features" && <figure>
              <Screenshot name="feature-selection-output" />
              <figcaption>Small dataset: 500 rows, 16 features</figcaption>
            </figure>}
          </div>
        </div>
        {project.live && <div className="matches">
          <Screenshot name="soccer-match-list" /><Screenshot name="soccer-prediction" />
        </div>}
      </article>;
    })}
  </section>;
}

function Details() {
  return <div className="details">
    <section id="experience">
      <h2>Experience</h2>
      {jobs.map((job, i) => <div className="entry" key={job.title}>
        <p className="when">{job.date}</p>
        <h3>{job.title}</h3><em>{job.place}</em><p>{job.description}</p>
        <JobFlow admissions={i === 0} />
      </div>)}
    </section>
    <section id="education">
      <h2>Education</h2>
      <div className="entry">
        <p className="when">September 2023 – June 2027</p>
        <h3>Bachelor of Science in Computer Science with Business Applications</h3>
        <em>University of California, Riverside</em>
      </div>
    </section>
    <section id="skills">
      <h2>Skills</h2>
      <dl>{Object.entries(skills).map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd><Tech text={value} /></dd></div>)}</dl>
    </section>
    <section id="contact">
      <h2>Contact</h2>
      <p>For full-time software engineering roles starting June 2027, write to <a href={`mailto:${email}`}>{email}</a></p>
    </section>
  </div>;
}

export default function Home() {
  return <>
    <main>
      <Masthead />
      <Profile />
      <nav aria-label="Sections">{sections.map(label =>
        <a key={label} href={`#${label.toLowerCase()}`}><span>{label}</span></a>)}</nav>
      <Projects />
      <Details />
    </main>
    <section className="practice" aria-label="Work in practice">
      {jobs.map((job, i) => <figure key={job.title}>
        <div className="strip">{job.title}</div>
        <JobFlow admissions={i === 0} />
        <figcaption><h2>{job.headline}</h2><p>{job.caption}</p></figcaption>
      </figure>)}
    </section>
    <footer data-motion="closing">
      <Rings count={5} /><strong>ASIM KAMAL</strong><em>Available June 2027</em>
      <a href="#top">Back to top <i aria-hidden="true" /></a>
    </footer>
  </>;
}
