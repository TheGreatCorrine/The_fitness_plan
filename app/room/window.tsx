"use client";
import { useEffect, useState } from "react";
export function WindowLight() {
  const [phase, setPhase] = useState("day"),
    [precip, setPrecip] = useState("");
  useEffect(() => {
    let rise = 7.5,
      set = 16.75,
      alive = true;
    function update() {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "America/Toronto",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .format(new Date())
        .split(":")
        .map(Number);
      const h = parts[0] + parts[1] / 60;
      setPhase(
        h < rise - 0.6 || h > set + 0.65
          ? "night"
          : h < rise + 1
            ? "dawn"
            : h > set - 1
              ? "dusk"
              : "day",
      );
    }
    async function refresh() {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=43.65&longitude=-79.38&current=weather_code&daily=sunrise,sunset&timezone=America%2FToronto&forecast_days=1",
          { signal: AbortSignal.timeout(7000) },
        );
        if (!res.ok) return;
        const d = await res.json();
        if (!alive) return;
        const hour = (s: string) =>
          Number(s.slice(11, 13)) + Number(s.slice(14, 16)) / 60;
        rise = hour(d.daily.sunrise[0]);
        set = hour(d.daily.sunset[0]);
        const c = d.current.weather_code;
        setPrecip(
          [71, 73, 75, 77, 85, 86].includes(c)
            ? "snow"
            : c >= 51 && c !== 77
              ? "rain"
              : "",
        );
        update();
      } catch {
        /* Keep local-time lighting when weather is unavailable. */
      }
    }
    update();
    void refresh();
    const t = setInterval(update, 60000),
      w = setInterval(refresh, 900000);
    return () => {
      alive = false;
      clearInterval(t);
      clearInterval(w);
    };
  }, []);
  return (
    <>
      <div aria-hidden className={"room-light " + phase} />
      <div aria-hidden className={"window-fx " + precip}>
        {precip &&
          Array.from({ length: 24 }, (_, i) => (
            <b
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: -(i % 7) + "s",
                animationDuration:
                  (precip === "snow" ? 4 + (i % 5) : 1 + (i % 3)) + "s",
              }}
            />
          ))}
      </div>
    </>
  );
}
