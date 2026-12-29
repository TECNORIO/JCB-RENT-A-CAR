import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { stationsQuery } from "@/modules/locais/stations.functions";
import { AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import {
  checkDriverAge,
  MIN_LICENCE_YEARS,
  MIN_RENTAL_DAYS,
  validateDates,
} from "@/modules/reservas/rules";
import {
  locationKinds,
  locationLabels,
  type BookingSearch,
  type LocationKind,
} from "@/modules/reservas/search";

const pad = (n: number) => String(n).padStart(2, "0");
const toDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (date: string, time: string) => (date && time ? new Date(`${date}T${time}`) : null);

const fieldCls =
  "h-11 w-full rounded-[var(--radius-card)] border border-input bg-muted px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";
const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

function LocationField({
  id,
  label,
  kind,
  setKind,
  morada,
  setMorada,
}: {
  id: string;
  label: string;
  kind: LocationKind;
  setKind: (k: LocationKind) => void;
  morada: string;
  setMorada: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <select
        id={id}
        value={kind}
        onChange={(e) => setKind(e.target.value as LocationKind)}
        className={fieldCls}
      >
        {locationKinds.map((k) => (
          <option key={k} value={k}>
            {locationLabels[k]}
          </option>
        ))}
      </select>
      {kind === "morada" && (
        <input
          aria-label={t.widget.addressLabel(label)}
          value={morada}
          maxLength={200}
          onChange={(e) => setMorada(e.target.value)}
          placeholder={t.widget.addressPlaceholder}
          className={cn(fieldCls, "mt-2")}
        />
      )}
    </div>
  );
}

function DateTimeField({
  id,
  label,
  date,
  time,
  min,
  onDate,
  onTime,
}: {
  id: string;
  label: string;
  date: string;
  time: string;
  min: string;
  onDate: (v: string) => void;
  onTime: (v: string) => void;
}) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="grid grid-cols-[1fr_7rem] gap-2">
        <input
          id={id}
          aria-label={t.widget.dateLabel(label)}
          type="date"
          min={min}
          value={date}
          onChange={(e) => onDate(e.target.value)}
          className={fieldCls}
        />
        <input
          aria-label={t.widget.timeLabel(label)}
          type="time"
          step={1800}
          min="08:00"
          max="20:00"
          value={time}
          onChange={(e) => onTime(e.target.value)}
          className={fieldCls}
        />
      </div>
    </div>
  );
}

export function BookingWidget({
  initial,
  className,
  title = t.widget.title,
}: {
  initial?: BookingSearch;
  className?: string;
  title?: string;
}) {
  const navigate = useNavigate();
  const [lev, setLev] = useState<LocationKind>(initial?.lev ?? "balcao");
  const [levMorada, setLevMorada] = useState(initial?.levMorada ?? "");
  const [dev, setDev] = useState<LocationKind>(initial?.dev ?? "balcao");
  const [devMorada, setDevMorada] = useState(initial?.devMorada ?? "");
  const [levDate, setLevDate] = useState(initial?.levData?.slice(0, 10) ?? "");
  const [levTime, setLevTime] = useState(initial?.levData?.slice(11, 16) ?? "10:00");
  const [devDate, setDevDate] = useState(initial?.devData?.slice(0, 10) ?? "");
  const [devTime, setDevTime] = useState(initial?.devData?.slice(11, 16) ?? "10:00");
  const [idade, setIdade] = useState<string>(initial?.idade ? String(initial.idade) : "30");
  const [carta, setCarta] = useState<string>(initial?.carta ? String(initial.carta) : "5");
  const { data: stations } = useQuery(stationsQuery());
  const [balcao, setBalcao] = useState<string | undefined>(initial?.balcao);
  const stationId = balcao ?? stations?.[0]?.id;
  const [tipo, setTipo] = useState<"comercial" | "ligeiro">(initial?.tipo ?? "ligeiro");
  const [today, setToday] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const now = new Date();
    setToday(toDate(now));
    if (!levDate) {
      const p = new Date(now);
      p.setDate(p.getDate() + 1);
      const d = new Date(now);
      d.setDate(d.getDate() + 4);
      setLevDate(toDate(p));
      setDevDate(toDate(d));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dateError = useMemo(
    () => (today ? validateDates(parse(levDate, levTime), parse(devDate, devTime)) : null),
    [levDate, levTime, devDate, devTime, today],
  );
  const age = checkDriverAge(Number(idade));
  const moradaError =
    (lev === "morada" && !levMorada.trim()) || (dev === "morada" && !devMorada.trim())
      ? t.widget.addressMissing
      : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (dateError || !age.ok || moradaError) return;
    navigate({
      to: "/reserva",
      search: {
        lev,
        levMorada: lev === "morada" ? levMorada : undefined,
        dev,
        devMorada: dev === "morada" ? devMorada : undefined,
        levData: `${levDate}T${levTime}`,
        devData: `${devDate}T${devTime}`,
        idade: Number(idade),
        carta: Number(carta),
        balcao: stationId,
        tipo,
      },
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn(
        "rounded-[var(--radius-modal)] border-t-4 border-brand bg-card p-5 text-card-foreground shadow-xl",
        className,
      )}
    >
      <h2 className="mb-4 text-2xl uppercase">{title}</h2>

      <div
        role="radiogroup"
        aria-label={t.widget.vehicleType}
        className="mb-4 grid grid-cols-2 rounded-[var(--radius-btn)] bg-muted p-1"
      >
        {(["comercial", "ligeiro"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={tipo === k}
            onClick={() => setTipo(k)}
            className={cn(
              "h-9 rounded-[calc(var(--radius-btn)-2px)] text-sm font-bold uppercase tracking-wide transition-colors",
              tipo === k ? "bg-ink text-brand" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {k === "comercial" ? t.widget.commercial : t.widget.passenger}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {stations && stations.length > 1 && (
          <div>
            <label htmlFor="bw-balcao" className={labelCls}>
              {t.widget.station}
            </label>
            <select
              id="bw-balcao"
              value={stationId ?? ""}
              onChange={(e) => setBalcao(e.target.value)}
              className={fieldCls}
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <LocationField
          id="bw-lev"
          label={t.widget.pickupPlace}
          kind={lev}
          setKind={setLev}
          morada={levMorada}
          setMorada={setLevMorada}
        />
        <DateTimeField
          id="bw-lev-data"
          label={t.widget.pickup}
          date={levDate}
          time={levTime}
          min={today}
          onDate={setLevDate}
          onTime={setLevTime}
        />
        <LocationField
          id="bw-dev"
          label={t.widget.dropoffPlace}
          kind={dev}
          setKind={setDev}
          morada={devMorada}
          setMorada={setDevMorada}
        />
        <DateTimeField
          id="bw-dev-data"
          label={t.widget.dropoff}
          date={devDate}
          time={devTime}
          min={levDate || today}
          onDate={setDevDate}
          onTime={setDevTime}
        />

        <div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bw-idade" className={labelCls}>
                {t.widget.driverAge}
              </label>
              <input
                id="bw-idade"
                type="number"
                inputMode="numeric"
                min={18}
                max={99}
                value={idade}
                onChange={(e) => setIdade(e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="bw-carta" className={labelCls}>
                {t.widget.licenceYears}
              </label>
              <input
                id="bw-carta"
                type="number"
                inputMode="numeric"
                min={0}
                max={80}
                value={carta}
                onChange={(e) => setCarta(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Info className="size-3.5" />
            {t.widget.licenceNotice(MIN_LICENCE_YEARS)}
          </p>
          {age.message && (
            <p
              role="status"
              className={cn(
                "mt-1 flex items-center gap-1 text-xs font-medium",
                age.ok ? "text-warning" : "text-destructive",
              )}
            >
              <AlertTriangle className="size-3.5 shrink-0" />
              {age.message}
            </p>
          )}
        </div>

        {(submitted || dateError === t.rules.minDays(MIN_RENTAL_DAYS)) &&
          (dateError || moradaError) && (
            <p
              role="alert"
              className="rounded-[var(--radius-card)] border-l-4 border-destructive bg-muted p-2 text-sm font-medium text-destructive"
            >
              {dateError ?? moradaError}
            </p>
          )}

        <Button type="submit" variant="cta" size="lg" className="w-full">
          {t.widget.submit}
        </Button>
        <Link
          to="/contacto"
          search={{ assunto: "sugestao" }}
          className="text-center text-sm font-semibold underline decoration-brand decoration-2 underline-offset-4"
        >
          {t.widget.suggestion}
        </Link>
      </div>
    </form>
  );
}
