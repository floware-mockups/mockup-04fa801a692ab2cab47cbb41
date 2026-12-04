// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CruscottoPuntualita");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CruscottoPuntualita");
import { useState } from "react";
import { Card, Button, Dialog, useTable, usePrototype } from "../floware";

function giorno(testo) {__mk();
  const s = String(testo || "").trim();
  const p = s.includes("/") ? s.split("/").reverse() : s.split("-");
  if (p.length !== 3) return null;
  const a = Number(p[0]); const m = Number(p[1]); const g = Number(p[2]);
  const d = new Date(Date.UTC(a,m-1,g));
  if (!a || d.getUTCFullYear() !== a || d.getUTCMonth() !== m-1 || d.getUTCDate() !== g) return null;
  return d.getTime()/86400000;
}
export default function CruscottoPuntualita(props) {__mk();
  const date = useTable("date-procedimento");
  const docs = useTable("documenti-contabili");
  const impegni = useTable("controlli");
  const { openDetail, navigate } = usePrototype();
  const [gruppo,setGruppo] = useState("");
  if (!date || !docs || !impegni) return <p>Dati collegati non disponibili.</p>;
  const a = date.column("Atto collegato"); const r = date.column("Ricevimento fattura"); const p = date.column("Data pagamento");
  const da = docs.column("Atto collegato"); const dt = docs.column("Tipo"); const ia = impegni.column("Atto");
  if ([a,r,p,da,dt,ia].some((i) => (__mk(), i < 0))) return <p>Mancano colonne necessarie al calcolo.</p>;
  const atti = [...new Set([...impegni.rows.map((x) => (__mk(), x[ia])), ...date.rows.map((x) => (__mk(), x[a])), ...docs.rows.map((x) => (__mk(), x[da]))])].filter((x) => (__mk(), x.trim()));
  const risultati = atti.map((atto) => {__mk();
    const righe = date.rows.filter((x) => (__mk(), x[a] === atto));
    const fatture = docs.rows.filter((x) => (__mk(), x[da] === atto && x[dt] === "Fattura"));
    let motivo = ""; let giorni = null;
    if (fatture.length !== 1) motivo = fatture.length ? "Più fatture: abbinamento da precisare" : "Fattura mancante";
    else if (righe.length !== 1) motivo = "Date assenti o collegamento multiplo";
    else {
      const inizio = giorno(righe[0][r]); const fine = giorno(righe[0][p]);
      if (inizio === null) motivo = "Ricevimento assente o non valido";
      else if (fine === null) motivo = "Pagamento effettivo assente o non valido";
      else if (fine < inizio) motivo = "Pagamento precedente al ricevimento";
      else giorni = fine-inizio;
    }
    const esito = giorni === null ? "Non verificabili" : giorni <= 30 ? "Entro 30 giorni" : "Oltre 30 giorni";
    return {atto, esito, motivo, giorni, indice:date.rows.findIndex((x) => (__mk(), x[a] === atto))};
  });
  const gruppi = [
    {nome:"Entro 30 giorni", colore:"var(--mk-c-green)", sfondo:"var(--mk-c-green-soft)"},
    {nome:"Oltre 30 giorni", colore:"var(--mk-c-red)", sfondo:"var(--mk-c-red-soft)"},
    {nome:"Non verificabili", colore:"var(--mk-c-gray)", sfondo:"var(--mk-c-gray-soft)"}
  ];
  const verificabili = risultati.filter((x) => (__mk(), x.giorni !== null)).length;
  const entro = risultati.filter((x) => (__mk(), x.esito === "Entro 30 giorni")).length;
  const percento = new Intl.NumberFormat("it-IT",{style:"percent",maximumFractionDigits:0});
  const senzaAtto = docs.rows.filter((x) => (__mk(), !x[da].trim())).length + date.rows.filter((x) => (__mk(), !x[a].trim())).length;
  return <Card title="Pagamenti: termine di 30 giorni"><div className="grid gap-3"><div className="grid gap-3 sm:grid-cols-3">{gruppi.map((g) => (__mk(), <div key={g.nome} className="rounded-lg p-4" style={{backgroundColor:g.sfondo,color:g.colore}}><p className="text-3xl font-bold">{risultati.filter((x) => (__mk(), x.esito === g.nome)).length}</p><strong>{g.nome}</strong><div><Button variant="link" onClick={() => (__mk(), setGruppo(g.nome))}>Mostra casi</Button></div></div>))}</div><p><strong>{atti.length} pratiche</strong> · Puntualità: {verificabili ? percento.format(entro/verificabili) : "non calcolabile"} sui {verificabili} casi con intervallo calcolabile.</p><p className="text-sm text-(--mk-muted)">Giorni di calendario dal ricevimento della fattura al pagamento effettivo; 30° giorno incluso. Date mancanti, intervalli negativi e fatture assenti o multiple non sono conteggiati come puntuali né come fuori termine. Il mandato non prova il pagamento. La completezza contabile è verificata separatamente.</p>{senzaAtto > 0 && <p className="text-(--mk-danger)">{senzaAtto} righe senza riferimento: non attribuibili a una pratica.</p>}<Button variant="secondary" onClick={() => (__mk(), navigate("documenti-contabili"))}>Apri controllo della catena contabile</Button>{gruppo && <Dialog title={gruppo} onClose={() => (__mk(), setGruppo(""))} footer={<Button onClick={() => (__mk(), setGruppo(""))}>Chiudi</Button>}><div className="grid gap-3">{risultati.filter((x) => (__mk(), x.esito === gruppo)).map((x) => (__mk(), <div key={x.atto} className="border-b border-(--mk-divider) pb-2"><strong>{x.atto}</strong><p>{x.giorni === null ? x.motivo : x.giorni + " giorni" + (x.giorni > 30 ? " · " + (x.giorni-30) + " oltre il termine" : "")}</p>{x.indice >= 0 && <Button variant="link" onClick={() => (__mk(), openDetail("date-procedimento",x.indice))}>Apri date</Button>}</div>))}{!risultati.some((x) => (__mk(), x.esito === gruppo)) && <p>Nessun caso.</p>}</div></Dialog>}</div></Card>;
}
