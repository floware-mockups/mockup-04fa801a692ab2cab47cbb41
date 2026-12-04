// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("GiorniPagamento");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("GiorniPagamento");
import { useTable, Badge } from "../floware";

function giorno(testo) {__mk();
  const s = String(testo || "").trim();
  const p = s.includes("/") ? s.split("/").reverse() : s.split("-");
  if (p.length !== 3) return null;
  const a = Number(p[0]); const m = Number(p[1]); const g = Number(p[2]);
  const d = new Date(Date.UTC(a,m-1,g));
  if (!a || d.getUTCFullYear() !== a || d.getUTCMonth() !== m-1 || d.getUTCDate() !== g) return null;
  return d.getTime()/86400000;
}
export default function GiorniPagamento({pageId,rowIndex,value}) {__mk();
  const table = useTable(pageId);
  const docs = useTable("documenti-contabili");
  if (!table || !docs) return <span>{value} Non disponibili</span>;
  const a = table.column("Atto collegato"); const r = table.column("Ricevimento fattura"); const p = table.column("Data pagamento");
  const da = docs.column("Atto collegato"); const dt = docs.column("Tipo");
  const row = table.rows[rowIndex];
  if (!row || [a,r,p,da,dt].some((i) => (__mk(), i < 0))) return <span>{value} Non verificabili</span>;
  const atto = row[a];
  const fatture = docs.rows.filter((x) => (__mk(), atto && x[da] === atto && x[dt] === "Fattura"));
  const date = table.rows.filter((x) => (__mk(), x[a] === atto));
  const inizio = giorno(row[r]); const fine = giorno(row[p]);
  const testo = String(row[p] || "").trim();
  const assente = !testo || testo === "—" || testo === "-";
  let esito = "Non verificabili";
  let tono = "neutral";
  if (fatture.length === 0) esito = "Fattura non presente";
  else if (fatture.length !== 1 || date.length !== 1) esito = "Abbinamento non univoco";
  else if (assente) esito = "Non ancora pagata";
  else if (inizio !== null && fine !== null && fine >= inizio) {
    const giorni = fine-inizio;
    esito = giorni + " · " + (giorni <= 30 ? "Entro 30 giorni" : "Oltre 30 giorni");
    tono = giorni <= 30 ? "primary" : "danger";
  }
  return <div className="grid gap-1"><span>{value}</span><Badge tone={tono}>{esito}</Badge></div>;
}
