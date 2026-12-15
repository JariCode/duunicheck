import './PrintSheet.css'
import { displayUrl, safeHttpUrl } from '../../utils'
import {
  hasClosing as letterHasClosing,
  hasGreeting as letterHasGreeting,
  letterLabels,
  letterLanguage,
} from '../../utils/letterParts'

// websiteLabel: the cover letter names the website in its own language; elsewhere it is Verkkosivu.
function profileLinks(person, websiteLabel = 'Verkkosivu') {
  return [
    ['LinkedIn', person.linkedin],
    ['GitHub', person.github],
    ['Portfolio', person.portfolio],
    [websiteLabel, person.website],
  ]
    .map(([label, value]) => [label, safeHttpUrl(value)])
    .filter(([, url]) => url)
}

function CvBulletSection({ title, value }) {
  const items = String(value || '')
    .split(/\r?\n/)
    .map((item) => item.replace(/^\s*[•*-]\s*/, '').trim())
    .filter(Boolean)
  if (!items.length) return null
  return (
    <section className="print-section cv-list-section">
      <h2>{title}</h2>
      <ul>
        {items.map((item, index) => (
          <li key={`${index}-${item}`}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function CvExperience({ value }) {
  const entries = String(value || '')
    .split(/\n\s*\n/)
    .map((entry) => entry.trim())
    .filter(Boolean)
  if (!entries.length) return null
  return (
    <section className="print-section cv-experience">
      <h2>Työkokemus</h2>
      <div className="cv-experience-list">
        {entries.map((entry, index) => {
          const [heading, ...details] = entry
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
          return (
            <article key={`${index}-${heading}`}>
              <h3>{heading}</h3>
              {details.length > 0 && <p>{details.join('\n')}</p>}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function CvPrint({ cv }) {
  const links = profileLinks(cv)

  return (
    <>
      <header className="cv-print-hero">
        <div>
          <h1>{cv.fullName}</h1>
          {cv.title && <p className="cv-print-title">{cv.title}</p>}
          {(cv.email || cv.phone) && (
            <p className="cv-print-contact" aria-label="Yhteystiedot">
              {cv.email && <a href={`mailto:${cv.email}`}>{cv.email}</a>}
              {cv.email && cv.phone && <span aria-hidden="true"> · </span>}
              {cv.phone && <a href={`tel:${cv.phone.replace(/[^+\d]/g, '')}`}>{cv.phone}</a>}
            </p>
          )}
        </div>
        {cv.photo && <img className="cv-print-photo" src={cv.photo} alt="" />}
      </header>
      {cv.summary && (
        <section className="print-section cv-print-profile">
          <h2>Profiili</h2>
          <p>{cv.summary}</p>
        </section>
      )}
      <div className="cv-print-columns">
        <aside className="cv-print-sidebar">
          <CvBulletSection title="IT-taidot" value={cv.skills} />
          <CvBulletSection title="Kielitaito" value={cv.languages} />
          {links.length > 0 && (
            <section className="print-section">
              <h2>Linkit</h2>
              <ul className="print-links">
                {links.map(([label, url]) => (
                  <li key={label}>
                    <b>{label}</b>
                    <a href={url}>{displayUrl(url)}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
        <main className="cv-print-main">
          <CvExperience value={cv.experience} />
          <CvBulletSection title="Koulutus" value={cv.education} />
          <CvBulletSection title="Sertifikaatit" value={cv.certificates} />
          <CvBulletSection title="Kurssit" value={cv.courses} />
          {cv.hobbies && (
            <section className="print-section">
              <h2>Harrastukset</h2>
              <p>{cv.hobbies}</p>
            </section>
          )}
        </main>
      </div>
    </>
  )
}

function replaceLetterFields(text, { job, cv }) {
  const values = {
    yritys: job?.company || '',
    company: job?.company || '',
    tehtävä: job?.role || '',
    role: job?.role || '',
    nimi: cv?.fullName || '',
    name: cv?.fullName || '',
    sijainti: job?.place || '',
    place: job?.place || '',
  }
  return text.replace(
    /\{\{\s*(yritys|company|tehtävä|role|nimi|name|sijainti|place)\s*\}\}/gi,
    (_, key) => values[key.toLowerCase()] || '',
  )
}

function ApplicationPrint({ document }) {
  const { job = {}, cv = {}, body = '' } = document
  const contact = [cv.email, cv.phone].filter(Boolean)
  const letterBody = replaceLetterFields(body, { job, cv }).trim()
  // The fixed texts follow the language of the letter (Finnish, English or Swedish).
  const labels = letterLabels(letterLanguage(letterBody))
  const links = profileLinks(cv, labels.website)
  const date = new Intl.DateTimeFormat(labels.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
  const hasGreeting = letterHasGreeting(letterBody)
  const hasClosing = letterHasClosing(letterBody)
  const paragraphs = letterBody
    ? letterBody
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => {
          const lines = part.split(/\r?\n/)
          const heading = lines[0].match(/^#\s+(.+)$/)?.[1] || ''
          if (heading) lines.shift()
          return { heading, text: lines.join('\n').trim() }
        })
    : []

  return (
    <>
      <header className="letter-titlebar">{labels.titlebar}</header>
      <header className="letter-sender">
        <div className="letter-sender-name">
          <h1>{cv.fullName}</h1>
          {cv.title && <p>{cv.title}</p>}
        </div>
        {/* Email, phone and the date under them. The company is named in the letter and the role
            in its heading, so there is no separate recipient box. */}
        <ul>
          {contact.map((item) => (
            <li key={item}>{item}</li>
          ))}
          <li className="letter-date">
            <time>{date}</time>
          </li>
        </ul>
      </header>
      <section className="letter-content">
        {job.role && (
          <>
            <span className="letter-label">{labels.role}</span>
            <h2>{job.role}</h2>
          </>
        )}
        <div className="letter-body">
          {!hasGreeting && <p>{labels.greeting}</p>}
          {paragraphs.map(({ heading, text }, index) =>
            heading ? (
              <section className="letter-text-section" key={`${heading}-${index}`}>
                <h3>{heading}</h3>
                <p>
                  {text.split('\n').map((line, lineIndex) => (
                    <span key={lineIndex}>
                      {lineIndex > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
              </section>
            ) : (
              <p className="letter-paragraph" key={index}>
                {text.split('\n').map((line, lineIndex) => (
                  <span key={lineIndex}>
                    {lineIndex > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            ),
          )}
          {!hasClosing && (
            <p className="letter-signoff">
              {labels.closing}
              <br />
              {cv.fullName}
            </p>
          )}
        </div>
      </section>
      {links.length > 0 && (
        <footer className="letter-links">
          <h2>{labels.links}</h2>
          <ul>
            {links.map(([label, url]) => (
              <li key={label}>
                <strong>{label}</strong>
                <a href={url}>{displayUrl(url)}</a>
              </li>
            ))}
          </ul>
        </footer>
      )}
    </>
  )
}

// "Tulosta yhteenveto / PDF": everything about one application (utils/applicationSummary.js builds the
// values, the PDF draws the same ones). Empty sections are left out.
function ApplicationSummaryPrint({ document }) {
  const { title, subtitle, printed, facts = [], attachments = [], events = [], notes, applicationText } = document
  return (
    <>
      <header className="letter-titlebar">HAKEMUS</header>
      <header className="summary-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <small>{printed}</small>
      </header>
      {facts.length > 0 && (
        <section className="summary-section">
          <h2>Perustiedot</h2>
          <table className="summary-table summary-facts">
            <colgroup>
              <col className="summary-label-col" />
              <col />
            </colgroup>
            <tbody>
              {facts.map(({ label, value, href }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{href ? <a href={href}>{displayUrl(value)}</a> : value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {attachments.length > 0 && (
        <section className="summary-section">
          <h2>Liitteet</h2>
          <table className="summary-table summary-facts">
            <colgroup>
              <col className="summary-label-col" />
              <col />
            </colgroup>
            <tbody>
              {attachments.map((item, index) =>
                item.missing ? (
                  <tr key={`missing-${index}`} className="summary-missing">
                    <th scope="row">Poistettu</th>
                    <td>{item.missing}</td>
                  </tr>
                ) : (
                  <tr key={`${item.label}-${index}`}>
                    <th scope="row">{item.label}</th>
                    <td>{item.value}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </section>
      )}
      {events.length > 0 && (
        <section className="summary-section">
          <h2>Tapahtumahistoria</h2>
          <table className="summary-table summary-events">
            <colgroup>
              <col className="summary-date-col" />
              <col className="summary-type-col" />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Päivä</th>
                <th scope="col">Tapahtuma</th>
                <th scope="col">Lisätieto</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event, index) => (
                <tr key={index}>
                  <td>{event.date}</td>
                  <td>{event.type}</td>
                  <td>{event.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {notes && (
        <section className="summary-section summary-notes">
          <h2>Muistiinpanot</h2>
          <p>{notes}</p>
        </section>
      )}
      {applicationText && (
        <section className="summary-section summary-notes">
          <h2>Vanha hakemusteksti</h2>
          <p>{applicationText}</p>
        </section>
      )}
    </>
  )
}

export default function PrintSheet({ document }) {
  if (!document) return null
  const kind = document.kind || 'notes'
  return (
    <article className={`print-document print-${kind}`}>
      {kind === 'cv' ? (
        <CvPrint cv={document.cv} />
      ) : kind === 'application' ? (
        <ApplicationPrint document={document} />
      ) : kind === 'applicationSummary' ? (
        <ApplicationSummaryPrint document={document} />
      ) : kind === 'letter' ? (
        <div className="letter-body">{document.body}</div>
      ) : (
        <>
          <h1>{document.title}</h1>
          {document.blocks.map((block, index) => (
            <section className="print-section" key={index}>
              <h2>{block.title}</h2>
              <p>{block.body}</p>
            </section>
          ))}
        </>
      )}
    </article>
  )
}
