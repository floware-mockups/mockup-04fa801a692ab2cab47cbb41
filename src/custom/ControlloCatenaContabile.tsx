// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("ControlloCatenaContabile");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("ControlloCatenaContabile");
import { useState } from "react";
import { Button, Card, Badge, Dialog, useTable, usePrototype } from "../floware";

function importo(testo) {__mk();
  const s = String(testo || "").replaceAll("€", "").split(".").join("").replace(",", ".").trim();
  return s && isFinite(Number(s)) ? Math.round(Number(s)*100) : null;
}
export default function ControlloCatenaContabile(props) {__mk();
  const docs = useTable("documenti-contabili"); const impegni = useTable("controlli");
  const { openDetail, navigate } = usePrototype();
  const [selezione,setSelezione] = useState("");
  if (!docs || !impegni) return <p>Dati collegati non disponibili.</p>;
  const da = docs.column("Atto collegato"); const dt = docs.column("Tipo"); const df = docs.column("Fornitore"); const di = docs.column("Importo"); const dn = docs.column("Documento");
  const ia = impegni.column("Atto"); const it = impegni.column("Tipo"); const iff = impegni.column("Fornitore"); const ii = impegni.column("Importo");
  if ([da,dt,df,di,dn,ia,it,iff,ii].some((i) => (__mk(), i < 0))) return <p>Mancano colonne necessarie al confronto.</p>;
  const atti = [...new Set([...impegni.rows.map((r) => (__mk(), r[ia])), ...docs.rows.map((r) => (__mk(), r[da]))])].filter((x) => (__mk(), x.trim()));
  const risultati = atti.map((atto) => {__mk();
    const basi = impegni.rows.map((r,index) => ((__mk(), {r,index}))).filter((x) => (__mk(), x.r[ia] === atto && x.r[it] === "Impegno"));
    const elenco = docs.rows.map((r,index) => ((__mk(), {r,index}))).filter((x) => (__mk(), x.r[da] === atto));
    const mancanti = []; const anomalie = []; const passi = [];
    if (!basi.length) mancanti.push("Impegno assente");
    if (basi.length > 1) anomalie.push("Più impegni: collegamento ambiguo");
    const base = basi.length === 1 ? basi[0].r : null;
    const valori = []; const beneficiari = [];
    if (base) {
      const n = importo(base[ii]); const b = base[iff].trim().toLocaleLowerCase();
      if (n === null) mancanti.push("Importo dell'impegno non valido"); else valori.push(n);
      if (!b) mancanti.push("Beneficiario dell'impegno assente"); else beneficiari.push(b);
    }
    passi.push("Impegno: " + (basi.length === 1 ? "presente" : basi.length ? "multiplo" : "assente"));
    for (const tipo of ["Fattura","Atto di liquidazione","Mandato","Pagamento"]) {__mk();
      const righe = elenco.filter((x) => (__mk(), x.r[dt] === tipo));
      passi.push(tipo + ": " + (righe.length === 1 ? "presente" : righe.length ? "multiplo" : "assente"));
      if (!righe.length) mancanti.push(tipo + " assente");
      if (righe.length > 1) anomalie.push(tipo + ": abbinamento multiplo da verificare");
    }
    for (const x of elenco) {__mk();
      if (!["Fattura","Atto di liquidazione","Mandato","Pagamento"].includes(x.r[dt])) { mancanti.push("Tipo documento non riconosciuto: " + x.r[dn]); continue; }
      const nome = x.r[dn] || "Documento senza identificativo";
      if (!x.r[dn].trim()) mancanti.push("Identificativo documento assente");
      const n = importo(x.r[di]); const b = x.r[df].trim().toLocaleLowerCase();
      if (n === null) mancanti.push(nome + ": importo assente o non valido"); else valori.push(n);
      if (!b) mancanti.push(nome + ": beneficiario assente"); else beneficiari.push(b);
    }
    if (new Set(valori).size > 1) anomalie.push("Importi non coerenti tra i passaggi disponibili");
    if (new Set(beneficiari).size > 1) anomalie.push("Beneficiari non coerenti tra i passaggi disponibili");
    const esito = anomalie.length ? "Anomalie" : mancanti.length ? "Incompleta" : "Coerente";
    return {atto,basi,elenco,mancanti,anomalie,passi,esito};
  });
  const corrente = risultati.find((x) => (__mk(), x.atto === selezione));
  const orfani = docs.rows.filter((x) => (__mk(), !x[da].trim())).length;
  return <Card title="Catena contabile: controllo per atto"><div className="grid gap-3"><div className="grid gap-3 sm:grid-cols-3">{[{nome:"Coerente",colore:"var(--mk-c-green)",sfondo:"var(--mk-c-green-soft)"},{nome:"Anomalie",colore:"var(--mk-c-red)",sfondo:"var(--mk-c-red-soft)"},{nome:"Incompleta",colore:"var(--mk-c-orange)",sfondo:"var(--mk-c-orange-soft)"}].map((g) => (__mk(), <div key={g.nome} className="rounded-lg p-4" style={{color:g.colore,backgroundColor:g.sfondo}}><p className="text-3xl font-bold">{risultati.filter((x) => (__mk(), x.esito === g.nome)).length}</p><strong>{g.nome}</strong></div>))}</div><p className="text-sm text-(--mk-muted)">Incrocio tramite Atto collegato: impegno → fattura → liquidazione → mandato → pagamento. Una catena è coerente solo con tutti i passaggi univoci e importi e beneficiari allineati. Le anomalie hanno priorità nel conteggio, anche con documenti mancanti. Nessun esito deriva dalle vecchie etichette della tabella.</p>{orfani > 0 && <p className="text-(--mk-danger)">{orfani} documenti senza collegamento ad un atto.</p>}<div className="flex flex-wrap gap-2">{risultati.map((x) => (__mk(), <div key={x.atto} className="rounded border border-(--mk-border) p-2"><Button variant="link" onClick={() => (__mk(), setSelezione(x.atto))}>{x.atto}</Button><Badge tone={x.esito === "Anomalie" ? "danger" : x.esito === "Coerente" ? "primary" : "neutral"}>{x.esito}{x.esito === "Anomalie" && x.mancanti.length ? " · incompleta" : ""}</Badge></div>))}</div><p className="text-sm text-(--mk-muted)">Confronto dimostrativo uno a uno: rate, pagamenti parziali e ripartizioni richiedono una riconciliazione dedicata. La sola data di pagamento non sostituisce il documento di pagamento.</p><Button variant="secondary" onClick={() => (__mk(), navigate("date-procedimento"))}>Apri puntualità dei pagamenti</Button>{corrente && <Dialog title={corrente.atto + " · " + corrente.esito} onClose={() => (__mk(), setSelezione(""))} footer={<Button onClick={() => (__mk(), setSelezione(""))}>Chiudi</Button>}><div className="grid gap-3"><p>{corrente.passi.join(" · ")}</p>{corrente.anomalie.map((s,i) => (__mk(), <p key={i} className="text-(--mk-danger)">{s}</p>))}{corrente.mancanti.length > 0 && <div><strong>Dati e documenti mancanti</strong>{corrente.mancanti.map((s,i) => (__mk(), <p key={i}>{s}</p>))}</div>}{corrente.basi.map((x) => (__mk(), <Button key={x.index} variant="link" onClick={() => (__mk(), openDetail("controlli",x.index))}>Impegno · {x.r[iff]} · {x.r[ii]}</Button>))}{corrente.elenco.map((x) => (__mk(), <Button key={x.index} variant="link" onClick={() => (__mk(), openDetail("documenti-contabili",x.index))}>{x.r[dn]} · {x.r[df]} · {x.r[di]}</Button>))}</div></Dialog>}</div></Card>;
}
