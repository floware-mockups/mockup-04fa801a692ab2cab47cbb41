// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("ControlloCatenaContabile");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("ControlloCatenaContabile");
import { Button, Card, Badge, useTable, usePrototype } from "../floware";

function giorno(testo) {__mk();
  const s = String(testo || "").trim();
  if (!s) return null;
  const p = s.includes("/") ? s.split("/").reverse() : s.split("-");
  if (p.length !== 3) return null;
  const a = Number(p[0]); const m = Number(p[1]); const g = Number(p[2]);
  const d = new Date(Date.UTC(a, m - 1, g));
  if (!a || d.getUTCFullYear() !== a || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== g) return null;
  return d.getTime() / 86400000;
}
function importo(testo) {__mk();
  const s = String(testo || "").replaceAll("€", "").split(".").join("").replace(",", ".").trim();
  return s && isFinite(Number(s)) ? Math.round(Number(s) * 100) : null;
}
function termine(ricezione, evento, limite, presente) {__mk();
  const r = giorno(ricezione); const e = giorno(evento);
  if (r === null) return "Non verificabile: ricevimento assente o non valido";
  if (evento && e === null) return "Non verificabile: data evento non valida";
  if (e !== null && e < r) return "Discrepanze: evento precedente al ricevimento";
  const oggi = new Date();
  const t = Date.UTC(oggi.getFullYear(), oggi.getMonth(), oggi.getDate()) / 86400000;
  if (r > t && e === null) return "Non verificabile: ricevimento futuro";
  const giorni = (e === null ? t : e) - r;
  const delta = giorni - limite;
  const esito = delta > 0 ? "Fuori termine: " + delta + " giorni di ritardo" : e === null ? "In attesa: " + (-delta) + " giorni residui" : "Nei termini: " + (-delta) + " giorni di margine";
  return esito + (e === null ? "; data evento mancante" : "; " + giorni + " giorni dal ricevimento") + (!presente ? "; documento mancante" : "");
}
export default function ControlloCatenaContabile(props) {__mk();
  const docs = useTable("documenti-contabili");
  const impegni = useTable("controlli");
  const date = useTable("date-procedimento");
  const { openDetail, navigate, notify } = usePrototype();
  if (!docs || !impegni || !date) return <p>Dati del controllo non disponibili.</p>;
  const da = docs.column("Atto collegato"); const dt = docs.column("Tipo");
  const df = docs.column("Fornitore"); const di = docs.column("Importo"); const dn = docs.column("Documento");
  const ia = impegni.column("Atto"); const it = impegni.column("Tipo");
  const iff = impegni.column("Fornitore"); const ii = impegni.column("Importo");
  const ra = date.column("Atto collegato"); const rr = date.column("Ricevimento fattura");
  const rl = date.column("Data liquidazione"); const rp = date.column("Data pagamento");
  if ([da,dt,df,di,dn,ia,it,iff,ii,ra,rr,rl,rp].some((i) => (__mk(), i < 0))) return <p>Mancano colonne necessarie al controllo.</p>;
  const riferimenti = [...new Set(docs.rows.map((r) => (__mk(), r[da])))];
  const risultati = riferimenti.map((atto) => {__mk();
    const documenti = docs.rows.map((r, index) => ((__mk(), {r,index}))).filter((x) => (__mk(), x.r[da] === atto));
    const basi = impegni.rows.map((r,index) => ((__mk(), {r,index}))).filter((x) => (__mk(), x.r[ia] === atto && x.r[it] === "Impegno"));
    const problemi = [];
    if (!atto) problemi.push("Mancante: riferimento dell'atto");
    if (basi.length !== 1) problemi.push(basi.length ? "Discrepanze: più impegni per riferimento" : "Mancante: determina di impegno");
    const base = basi.length === 1 ? basi[0].r : null;
    if (base && (!base[iff].trim() || importo(base[ii]) === null)) problemi.push("Discrepanze: dati dell'impegno incompleti");
    for (const tipo of ["Fattura", "Atto di liquidazione", "Mandato"]) {__mk();
      const elenco = documenti.filter((x) => (__mk(), x.r[dt] === tipo));
      if (!elenco.length) problemi.push("Mancante: " + tipo);
      if (elenco.length > 1) problemi.push("Discrepanze: più documenti di tipo " + tipo + ", abbinamento da verificare");
      for (const x of elenco) {__mk();
        if (base) {
          const n = x.r[df].trim().toLocaleLowerCase();
          if (!n || n !== base[iff].trim().toLocaleLowerCase()) problemi.push("Discrepanze: beneficiario/creditore di " + x.r[dn]);
          if (importo(x.r[di]) === null || importo(x.r[di]) !== importo(base[ii])) problemi.push("Discrepanze: importo di " + x.r[dn]);
        }
      }
    }
    const dr = date.rows.filter((r) => (__mk(), r[ra] === atto));
    const univoco = dr.length === 1;
    const dati = univoco ? dr[0] : null;
    const liq = documenti.filter((x) => (__mk(), x.r[dt] === "Atto di liquidazione")).length === 1;
    const fat = documenti.filter((x) => (__mk(), x.r[dt] === "Fattura")).length === 1;
    const man = documenti.filter((x) => (__mk(), x.r[dt] === "Mandato")).length === 1;
    const ricezione = dati && fat ? dati[rr] : "";
    const l = univoco ? termine(ricezione, dati[rl], 20, liq) : "Non verificabile: date assenti o duplicate";
    const p = univoco ? termine(ricezione, dati[rp], 30, man) : "Non verificabile: date assenti o duplicate";
    const confronto = problemi.length ? problemi.join("; ") : "Importi e beneficiari coerenti";
    return {atto, documenti, basi, confronto, l, p, esito: confronto + " | Liquidazione: " + l + " | Pagamento: " + p};
  });
  const registra = () => {__mk();
    const de = docs.column("Esito controllo"); const ic = impegni.column("Controllo");
    if (de < 0 || ic < 0) { notify("Mancano le colonne degli esiti."); return; }
    for (const x of risultati) {__mk();
      for (const d of x.documenti) {__mk();docs.setCell(d.index, de, x.esito);}
      for (const b of x.basi) {__mk();impegni.setCell(b.index, ic, x.esito);}
    }
    notify("Esiti aggiornati in memoria nelle due pagine.");
  };
  return <Card title="Controllo operativo per atto"><div className="grid gap-4"><p>Prima si confrontano importi e beneficiari con l'impegno, poi i termini in giorni di calendario dalla ricezione. Nessuna compensazione tra documenti multipli. La data del mandato non equivale al pagamento.</p><div className="flex flex-wrap gap-2"><Button onClick={registra}>Registra esiti nelle due pagine</Button><Button variant="secondary" onClick={() => (__mk(), navigate("date-procedimento"))}>Modifica le tre date</Button></div>{risultati.map((x) => (__mk(), <div key={x.atto} className="grid gap-2 border-t border-(--mk-divider) pt-3"><strong>{x.atto || "Riferimento assente"}</strong><Badge tone={x.confronto.includes("Discrepanze") ? "danger" : "neutral"}>{x.confronto}</Badge><p>Liquidazione, 20 giorni: {x.l}</p><p>Pagamento, 30 giorni: {x.p}</p><div className="flex flex-wrap gap-2">{x.basi.map((b) => (__mk(), <Button key={b.index} variant="link" onClick={() => (__mk(), openDetail("controlli", b.index))}>Apri impegno</Button>))}{x.documenti.map((d) => (__mk(), <Button key={d.index} variant="link" onClick={() => (__mk(), openDetail("documenti-contabili", d.index))}>{d.r[dn]}</Button>))}</div></div>))}</div></Card>;
}
