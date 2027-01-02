import { useState } from "react";
import { Link } from "react-router-dom";
const notice="https://mahadbt.maharashtra.gov.in/login/login";
export function ScholarshipGuide(){
  const [year,setYear]=useState(""),[status,setStatus]=useState("");
  const current=year==="2026–27" && (status==="Fresh"||status==="Renewal");
  const returned=["2023–24","2024–25","2025–26"].includes(year)&&status==="Sent Back";
  return <article className="student-guide">
    <h1>MahaDBT scholarship application guide</h1>
    <p>Choose the academic year on your application and its current status to find the right portal.</p>
    <label>Academic year<select value={year} onChange={e=>setYear(e.target.value)}><option value="">Select year</option>{["2026–27","2025–26","2024–25","2023–24","Other year"].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Application status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Select status</option>{["Fresh","Renewal","Sent Back","Other or unsure"].map(x=><option key={x}>{x}</option>)}</select></label>
    <section aria-live="polite">{year && status && <><h2>Your next step</h2>{current?<p>Start your {status.toLowerCase()} application on <a href="https://mahadbt2.maharashtra.gov.in/">MahaDBT 2.0</a>.</p>:returned?<p>Open the returned application on <a href={notice}>MahaDBT 1.0</a>. Read the scrutiny remark, correct the requested information or attachment, then resubmit.</p>:<p>The published transition notice gives no specific route for this combination. Check the <a href={notice}>official notice</a> and confirm with your institute’s scholarship office.</p>}</>}</section>
    <h2>Before you submit</h2><ul><li>Compare the document list for your particular scheme with the files you plan to upload.</li><li>Check each attachment is legible, complete and for the correct academic year.</li><li>Ask your institute whether it needs a printed application or supporting copies. Keep the acknowledgement from the official portal.</li></ul>
    <p><Link to="/schemes?category=Education%20%26%20Scholarships">Browse education schemes and their requirements</Link></p>
    <small>Routing source: <a href={notice}>Government of Maharashtra applicant notice</a>. Applications and corrections take place on the official portal.</small>
  </article>;
}
