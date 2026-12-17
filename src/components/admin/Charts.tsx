import s from "./admin.module.css";

type Point = { label: string; value: number };

export function ColumnChart({ data }: { data: Point[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={s.columns}>
      {data.map((d) => (
        <div key={d.label} className={s.column} title={`${d.label}: ${d.value}`}>
          <span>{d.value || ""}</span>
          <div className={s.bar} style={{ height: `${(d.value / max) * 75}%` }} />
          <span>{d.label.slice(0, 2)}</span>
        </div>
      ))}
    </div>
  );
}

export function RowChart({ data }: { data: Point[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <>
      {data.map((d) => (
        <div key={d.label} className={s.row}>
          <span>{d.label}</span>
          <div><div className={s.meter} style={{ width: `${(d.value / max) * 100}%` }} /></div>
          <span>{d.value}</span>
        </div>
      ))}
    </>
  );
}