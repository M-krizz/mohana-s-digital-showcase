import React, { useState } from 'react';
import { content } from './content';
import { numerals, positions } from './Hall';

const lines = [
  'I study computer science in Coimbatore, where I work on computer vision and full-stack applications.',
  'From the shifting edges of a glacier to the route of a shared ride, each project began with a question.',
  'Two internships brought my work out of the notebook and into the hands of other people.',
  'The tools I reach for, from the first experiment to the finished application.',
  'The lectures, algorithms and late nights behind the work.',
  'Working on a research idea or building an app? I’d love to hear about it.',
];

const { profile, education, experience, skills, projectCategories } = content;
const labels = {
  languages: 'Languages',
  backendData: 'Backend & data',
  librariesFrameworks: 'Libraries & frameworks',
  developerTools: 'Developer tools',
};

function List({ items }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Projects() {
  const [category, select] = useState(0);
  return (
    <>
      <div className="filters">
        {projectCategories.map(({ title }, i) => (
          <button
            key={title}
            aria-pressed={i === category}
            onClick={() => select(i)}
          >
            {title}
          </button>
        ))}
      </div>
      {projectCategories[category].projects.map((project) => (
        <details key={project.title}>
          <summary>
            <span>{project.title}</span>
            <small>{project.tech.join(' · ')}</small>
          </summary>
          <List items={project.points} />
          {project.link && <a href={project.link}>View on GitHub ↗</a>}
        </details>
      ))}
    </>
  );
}

export default function Notes({ name, index, next, close }) {
  return (
    <>
      <div className="frontispiece">
        <div className="kicker">Station module {numerals[index]}</div>
        <h2>{name}</h2>
        <div
          className="drawing"
          style={{ backgroundPosition: positions[index] }}
        />
        <p>{lines[index]}</p>
      </div>
      <div className="page">
        <div className="page-copy" tabIndex={0}>
          {name === 'About' && (
            <>
              <img
                className="portrait"
                src="/profile-photo.png"
                alt={profile.name}
              />
              <h3>{profile.name}</h3>
              <b>{profile.location}</b>
              <p>{content.objective}</p>
              <a href="/Mohana_Krishnan_MV_Resume.pdf" download>
                Download résumé ↓
              </a>
            </>
          )}
          {name === 'Projects' && <Projects />}
          {name === 'Experience' &&
            experience.map((job) => (
              <section key={job.company}>
                <h3>{job.role}</h3>
                <b>{job.company}</b>
                <div>
                  {job.duration} · {job.location}
                </div>
                <List items={job.achievements} />
              </section>
            ))}
          {name === 'Skills' &&
            Object.entries(skills).map(([key, items]) => (
              <section key={key}>
                <h3>{labels[key]}</h3>
                {items.join(' · ')}
              </section>
            ))}
          {name === 'Education' && (
            <>
              <h3>{education.institution}</h3>
              <b>{education.degree}</b>
              <p>
                {education.location} · {education.graduation}
                <br />
                CGPA {education.cgpa}
              </p>
              <h3>Coursework</h3>
              <List items={education.coursework} />
            </>
          )}
          {name === 'Contact' && (
            <div className="contact">
              <p>{profile.location}</p>
              <a href={'mailto:' + profile.email}>{profile.email} ↗</a>
              <a href={'tel:' + profile.mobile.replaceAll(' ', '')}>
                {profile.mobile}
              </a>
              <a href={profile.linkedin}>LinkedIn ↗</a>
              <a href={profile.github}>GitHub ↗</a>
            </div>
          )}
        </div>
        <div className="page-links">
          <button onClick={close}>← Station</button>
          <button onClick={next}>
            {index === 5 ? 'First' : 'Next'} room →
          </button>
        </div>
      </div>
    </>
  );
}
