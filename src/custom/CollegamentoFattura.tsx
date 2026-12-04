// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CollegamentoFattura");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CollegamentoFattura");
import { Button, useTable, usePrototype } from "../floware";

export default function CollegamentoFattura({ value }) {__mk();
  const docs = useTable("documenti-contabili");
  const { openDetail } = usePrototype();
  if (!docs) return <span>{value} · Documenti non disponibili</span>;
  const a = docs.column("Atto collegato");
  const t = docs.column("Tipo");
  const n = docs.column("Documento");
  if ([a,t,n].some((i) => (__mk(), i < 0))) return <span>{value} · Collegamento non disponibile</span>;
  const fatture = docs.rows.map((r,index) => ((__mk(), {r,index}))).filter((x) => (__mk(), value && x.r[a] === value && x.r[t] === "Fattura"));
  return <div className="grid gap-1"><span>{value}</span>{fatture.length === 0 && <span className="text-(--mk-muted)">Fattura non presente</span>}{fatture.length > 1 && <span className="text-(--mk-danger)">Abbinamento multiplo da verificare</span>}{fatture.map((x) => (__mk(), <Button key={x.index} variant="link" onClick={() => (__mk(), openDetail("documenti-contabili", x.index))}>Apri {x.r[n]}</Button>))}</div>;
}
