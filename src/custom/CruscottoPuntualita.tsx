// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CruscottoPuntualita");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CruscottoPuntualita");
import { useState } from "react";
import { Card, Field, Badge, TextInput, useTable } from "../floware";

function giorno(testo) {__mk();
  const s = String(testo || "").trim();
  const p = s.includes("/") ? s.split("/").reverse() : s.split("-");
  if (p.length !== 3) return null;
  const a = Number(p[0]); const m = Number(p[1]); const g = Number(p[2]);
  const d = new Date(Date.UTC(a,m-1,g));
  if (!a || d.getUTCFullYear() !== a || d.getUTCMonth() !== m-1 || d.getUTCDate() !== g) return null;
  return d.getTime()/86400000;
}
function vuota(testo) {__mk();
  const s = String(testo || "").trim();
  return !s || s === "—" || s === "-";
}
export default function CruscottoPuntualita({pageId}) {__mk();
  const date = useTable(pageId);
  const docs = useTable("documenti-contabili");
  const [base,setBase] = useState("1000");
  if (!date || !docs) return <p>Dati non disponibili.</p>;
  const a = date.column("Atto collegato"); const r = date.column("Ricevimento fattura"); const p = date.column("Data pagamento");
  const da = docs.column("Atto collegato"); const dt = docs.column("Tipo");
  if ([a,r,p,da,dt].some((i) => (__mk(), i < 0))) return <p>Mancano le colonne per il calcolo.</p>;
  const fatture = docs.rows.filter((x) => (__mk(), x[dt] === "Fattura"));
  const esiti = fatture.map((f) => {__mk();
    const atto = f[da];
    const collegate = date.rows.filter((x) => (__mk(), atto && x[a] === atto));
    const omonime = fatture.filter((x) => (__mk(), x[da] === atto));
    if (collegate.length !== 1 || omonime.length !== 1) return "Non verificabili";
    const row = collegate[0];
    if (vuota(row[p])) return "Non ancora pagate";
    const inizio = giorno(row[r]); const fine = giorno(row[p]);
    if (inizio === null || fine === null || fine < inizio) return "Non verificabili";
    return fine-inizio <= 30 ? "Entro 30 giorni" : "Oltre 30 giorni";
  });
  const gruppi = [
    {nome:"Entro 30 giorni",colore:"var(--mk-c-green)"},
    {nome:"Oltre 30 giorni",colore:"var(--mk-c-red)"},
    {nome:"Non ancora pagate",colore:"var(--mk-c-orange)"},
    {nome:"Non verificabili",colore:"var(--mk-c-gray)"}
  ].map((g) => ((__mk(), {nome:g.nome,colore:g.colore,n:esiti.filter((e) => (__mk(), e === g.nome)).length})));
  const entro = gruppi[0].n; const oltre = gruppi[1].n;
  const pagate = entro+oltre;
  const tasso = pagate ? entro/pagate : null;
  const percento = new Intl.NumberFormat("it-IT",{style:"percent",maximumFractionDigits:1});
  const euro = new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR"});
  const importo = Number(base);
  const valido = base.trim() !== "" && isFinite(importo) && importo >= 0;
  const senzaFattura = date.rows.filter((x) => (__mk(), !fatture.some((f) => (__mk(), f[da] && f[da] === x[a])))).length;
  return <div className="grid gap-4"><Card title="Fatture e termine di 30 giorni"><div className="grid gap-4"><p>Collegamento tramite Atto collegato. Giorni di calendario dal ricevimento all’effettivo pagamento, senza ponderazione per importo. Il trentesimo giorno è incluso nel termine.</p><Field label="Fatture nel perimetro">{fatture.length}</Field>{gruppi.map((g) => (__mk(), <div key={g.nome} className="grid gap-1"><div className="flex flex-wrap justify-between gap-2"><strong>{g.nome}</strong><span>{g.n} · {fatture.length ? percento.format(g.n/fatture.length) : "—"}</span></div><div className="h-4 rounded bg-(--mk-subtle)"><div className="h-4 rounded" style={{width:(fatture.length ? g.n/fatture.length*100 : 0)+"%",backgroundColor:g.colore}} /></div></div>))}<p className="text-sm text-(--mk-muted)">Percentuali sul totale delle fatture. Le righe senza una fattura collegata ({senzaFattura}) non sono conteggiate come fatture. Abbinamenti multipli, date mancanti dei pagamenti presenti e intervalli negativi sono non verificabili. Una data pagamento assente identifica una fattura non ancora pagata.</p><Field label="Indicatore di rispetto del termine"><Badge tone={tasso === null ? "neutral" : oltre ? "danger" : "primary"}>{tasso === null ? "Non calcolabile" : percento.format(tasso)}</Badge><p>{entro} pagamenti entro termine su {pagate} pagamenti verificabili. Fatture non pagate e non verificabili escluse dal denominatore.</p></Field></div></Card><Card title="Simulazione illustrativa della quota del 30%"><div className="grid gap-3"><p>Scenario ipotetico, non calcolo retributivo ufficiale né attestazione normativa. Si assume, solo per la dimostrazione, che la quota maturi proporzionalmente alla percentuale di pagamenti puntuali. Non viene determinato il diritto alla retribuzione.</p><TextInput label="Retribuzione di risultato teorica di esempio (€)" type="number" value={base} onChange={setBase}/>{!valido && <p className="text-(--mk-danger)">Indicare un importo non negativo.</p>}{valido && <><Field label="Quota teorica collegata al parametro (30%)">{euro.format(importo*0.3)}</Field><Field label="Quota simulata: importo × 30% × indicatore">{tasso === null ? "Non calcolabile senza pagamenti verificabili" : euro.format(importo*0.3*tasso)}</Field><Field label="Incidenza simulata sulla base teorica">{tasso === null ? "—" : percento.format(0.3*tasso)}</Field></>}<p className="text-sm text-(--mk-muted)">Scenario aggregato: nei dati non è presente l’attribuzione delle fatture ai singoli responsabili. Il restante 70% non viene valutato. Criteri effettivi, esclusioni e regole di valutazione devono essere definiti e verificati separatamente. Dati inventati; modifiche solo in memoria.</p></div></Card></div>;
}
