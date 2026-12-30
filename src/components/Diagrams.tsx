import { Screenshot } from "./Screenshot";

function NodeBox({ title, detail, highlight = false, pulse = false }: {
  title: string; detail: string; highlight?: boolean; pulse?: boolean;
}) {
  return <div className={highlight ? "node highlight" : "node"}>
    <strong>{title}</strong><span>{detail}</span>
    {(pulse || highlight) && <div className="lit" aria-hidden="true"><strong>{title}</strong><span>{detail}</span></div>}
    {pulse && <i className="dot" aria-hidden="true" />}
  </div>;
}

function Arrow() {
  return <i className="arrow" aria-hidden="true"><i /></i>;
}

export function Soccer() {
  return <figure className="system">
    <div className="panel">
      <div className="architecture" data-motion="soccer">
        <NodeBox title="Next.js web app" detail="Vercel" />
        <div className="token"><Arrow /><span>Firebase sign-in token</span></div>
        <div className="service">
          <div><b>FastAPI service</b><span>Render</span></div>
          <div className="steps">
            <span>Check token<i className="lit" aria-hidden="true">Check token</i></span><Arrow />
            <span>Check daily limit<i className="lit" aria-hidden="true">Check daily limit</i></span><Arrow />
            <span className="highlight">Dixon-Coles model<i className="lit" aria-hidden="true">Dixon-Coles model</i></span>
          </div>
        </div>
        <div className="outputs">
          <NodeBox title="Firestore" detail="daily limits" pulse />
          <NodeBox title="Football data" detail="fixtures, form" pulse />
          <NodeBox title="Gemini" detail="explanations" pulse />
          <NodeBox title="SQLite" detail="predictions" pulse />
        </div>
      </div>
    </div>
    <figcaption>The model sets every probability. Gemini only explains the result.</figcaption>
  </figure>;
}

export function Orders() {
  return <div className="panel orders">
    <div>
      <div className="sequence">
        <NodeBox title="Pending" detail="order" /><Arrow />
        <NodeBox title="Verified" detail="order" /><Arrow />
        <NodeBox title="Dispensed" detail="order" />
      </div>
      <div className="checks">
        <strong className="highlight">Database checks each dispense</strong>
        <ul>
          <li>A pharmacist is dispensing</li><li>The order is verified</li>
          <li>The lot has not expired</li><li>Enough stock is on hand</li>
        </ul>
      </div>
    </div>
  </div>;
}

export function Fridgy() {
  return <div className="panel fridge">
    <div className="phones">
      <Screenshot name="fridgy-home" /><Screenshot name="fridgy-section" /><Screenshot name="fridgy-grocery" />
    </div>
    <div className="barcode">
      <NodeBox title="Expo app" detail="scans a barcode" /><Arrow />
      <NodeBox title="Cloud Function" detail="checks sign-in" /><Arrow />
      <NodeBox title="FatSecret API" detail="finds the food" />
    </div>
  </div>;
}

export function Features() {
  return <div className="panel features">
    <div className="matrix" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} />)}</div>
    <div className="scores"><span>70%</span>before<strong>97%</strong><span>best 2 of 64</span></div>
  </div>;
}

export function JobFlow({ admissions }: { admissions: boolean }) {
  return <div className="panel job" data-motion="job">
    {admissions ? <div className="portal">
      <div className="sources">
        <NodeBox title="Admission status" detail="shown separately" />
        <NodeBox title="Financial aid status" detail="shown separately" />
      </div>
      <div className="merge"><Arrow /><i className="dot" /><i className="dot" /></div>
      <NodeBox title="Applicant portal" detail="one combined view" highlight />
    </div> : <div className="websites">
      <NodeBox title="Figma" detail="mockups" /><Arrow />
      <NodeBox title="React" detail="components" highlight /><Arrow />
      <div className="sites">
        <div aria-hidden="true"><i /><i /><i /><i /></div>
        4 Next.js websites
      </div>
    </div>}
  </div>;
}
