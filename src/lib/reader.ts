const DUTY_HEADING =
  /\b(responsibilit\w*|dut(y|ies)|what you('|’)?ll (do|be doing|own)|what you will do|scope of work|job description|role overview|about the role|day[- ]to[- ]day|key deliverables)\b/i;
const OTHER_HEADING =
  /\b(requirements?|qualifications?|skills?|eligib\w*|(candidate|desired|ideal) (profile|candidate)|who you are|you have|what (else )?(you|we) (need|look|offer|care)\w*|about (us|the company|the team|our)|benefits?|perks|compensation|salary|education|experience|how to apply|location|nice to have|preferred)\b/i;
const NOT_WORK =
  /\b(\d+ ?(-|–|to|\+)? ?\d* ?\+? ?(years?|yrs?)\b|b\.? ?com|m\.? ?com|mba|graduat\w*|degree|bachelor\w*|qualification|fresher|proficien\w*|knowledge of|notice period|salary|ctc|lpa|full[- ]?time|share (your|their|updated)|resume|cv|apply now|reporting to)\b/i;
const WORK_VERB =
  /\b(accoun|assist|analy[sz]|check|collect|coordinat|creat|enter|ensur|file|follow|handl|maintain|mak|manag|match|monitor|pay|perform|post|prepar|process|rais|reconcil|record|review|run|schedul|send|submit|support|track|updat|verif|work)\w*\b/i;
const CITIES =
  /\b(Mumbai|Navi Mumbai|Thane|Delhi|New Delhi|Gurugram|Gurgaon|Noida|Bengaluru|Bangalore|Hyderabad|Chennai|Pune|Kolkata|Ahmedabad|Jaipur|Kochi|Coimbatore|Indore|Vadodara|Surat|Lucknow|Chandigarh|Nagpur)\b/i;
const BULLET = /^[\s•●▪◦‣·*\-–—>✔✅➢❖]*(?:\(?\d{1,2}[.)]\s+)?/;
const ROLE =
  /\b((senior|junior|assistant|associate|deputy|lead) )?((accounts?|finance|purchase|billing|payables?|AP|accounting) )?(executive|assistant|officer|associate|analyst|manager|specialist|intern|coordinator)\b|\b(senior |junior |assistant )?accountant\b/i;

function toLines(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\s[•●▪➢❖]\s*/g, "\n")
    .split("\n")
    .flatMap((line) => (line.length > 220 ? line.split(/(?<=[a-z)]\.)\s+(?=[A-Z])/) : [line]))
    .map((line) => line.replace(BULLET, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

const isHeading = (line: string) => line.length <= 70 && line.split(" ").length <= 9 && !/[a-z]\.$/.test(line);

export function readPost(text: string, hints: { title?: string; company?: string } = {}) {
  const lines = toLines(text.slice(0, 15_000));
  const hasDutySection = lines.some((line) => isHeading(line) && DUTY_HEADING.test(line) && !OTHER_HEADING.test(line));
  const duties: string[] = [];
  let inDuties = !hasDutySection;

  for (const raw of lines) {
    const line = raw.replace(/\*/g, "").trim();
    if (isHeading(line)) {
      if (DUTY_HEADING.test(line)) {
        inDuties = true;
        continue;
      }
      if (OTHER_HEADING.test(line) && (!WORK_VERB.test(line) || line.endsWith(":"))) {
        inDuties = false;
        continue;
      }
    }
    if (!inDuties) continue;
    const words = line.split(" ").length;
    if (words < 3 || NOT_WORK.test(line) || !WORK_VERB.test(line)) continue;
    if (!duties.some((seen) => seen.toLowerCase() === line.toLowerCase())) duties.push(line);
  }

  const first = lines[0] ?? "";
  const named = lines.find((line) => /^(job title|role|position|designation)\s*:/i.test(line))?.split(":")[1]?.trim();
  const role = lines.slice(0, 8).join(" \n").match(ROLE)?.[0];
  return {
    title: hints.title?.trim() || named || (first.length <= 70 ? first : role) || "Open role",
    company: hints.company?.trim() || lines.find((line) => /^company( name)?\s*:/i.test(line))?.split(":")[1]?.trim(),
    city: text.match(CITIES)?.[0],
    duties: duties.slice(0, 30),
  };
}
