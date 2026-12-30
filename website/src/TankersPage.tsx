import { type PointerEvent, useState } from "react";
import type { Language } from "./api";
import data from "./tankerData.json";
import { type TankerTexts, tankerTexts } from "./tankerTexts";

type Month = { month: string; booked: number | null; delivered: number | null };
type Known = { month: string; booked: number; delivered: number };

const months: Month[] = data.months;
const hasNumbers = (month: Month): month is Known => month.booked !== null && month.delivered !== null;

const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN" };
const share = (part: number, whole: number) => (part / whole) * 100;

// D5: numbers in Indian style, like 3,39,508, with the digits 0 to 9 in every language
const number = (value: number) => value.toLocaleString("en-IN");
const percent = (value: number) => `${value.toFixed(1)}%`;

function monthName(month: string, language: Language, length: "long" | "short" = "long") {
  const [year, number] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(`${locale[language]}-u-nu-latn`, { month: length, year: "numeric" }).format(new Date(year, number - 1, 1));
}

// Public data about tankers (SPEC.md, section 10). It has no prices, delays or reasons, and the page says so.
export function TankersPage({ language }: { language: Language }) {
  const t = tankerTexts[language];
  return (
    <main className="reading">
      <h1>{t.title}</h1>
      <p>{t.intro}</p>

      <h2>{t.areaTitle}</h2>
      <p>{t.areaIntro}</p>
      <div className="wide-table">
        <table>
          <thead>
            <tr>
              <th scope="col">{t.section}</th>
              <th scope="col">{t.period}</th>
              <th scope="col">{t.booked}</th>
              <th scope="col">{t.delivered}</th>
              <th scope="col">{t.share}</th>
            </tr>
          </thead>
          <tbody>
            {data.sections.map((section) => (
              <tr key={section.name}>
                <th scope="row">{section.name}</th>
                <td>{t.monthsOfPeriod(section.from, section.to, section.months)}</td>
                <td>{number(section.booked)}</td>
                <td>{number(section.delivered)}</td>
                <td>{percent(share(section.delivered, section.booked))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">{t.areaNote}</p>

      <h2>{t.cityTitle}</h2>
      <CityCharts language={language} t={t} />
      <p className="note">{t.gapNote}</p>
      <details>
        <summary>{t.asTable}</summary>
        <div className="wide-table">
          <table>
            <thead>
              <tr>
                <th scope="col">{t.month}</th>
                <th scope="col">{t.booked}</th>
                <th scope="col">{t.delivered}</th>
                <th scope="col">{t.share}</th>
              </tr>
            </thead>
            <tbody>
              {months.map((month) => (
                <tr key={month.month}>
                  <th scope="row">{monthName(month.month, language)}</th>
                  {hasNumbers(month) ? (
                    <>
                      <td>{number(month.booked)}</td>
                      <td>{number(month.delivered)}</td>
                      <td>{percent(share(month.delivered, month.booked))}</td>
                    </>
                  ) : (
                    <td colSpan={3}>{t.noData}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <h2>{t.missingTitle}</h2>
      <p>{t.missing}</p>

      <h2>{t.sourceTitle}</h2>
      <p>
        {t.source}{" "}
        <a href="https://data.telangana.gov.in">Telangana Open Data Portal</a>, <a href="https://www.neervazhvu.org/hyderabad/tanker">Neer Vazhvu</a>.
      </p>
      <p>{t.sourceNote}</p>
    </main>
  );
}

// The charts are 340 wide. Both share the same months from left to right.
const LEFT = 46;
const STEP = (340 - LEFT) / months.length;
const x = (index: number) => LEFT + index * STEP;

const BAR_TOP = 350_000;
const barY = (value: number) => 150 - (value / BAR_TOP) * 140;

const SHARE_LOW = 85; // the share chart starts here, and says so
const shareY = (value: number) => 90 - ((value - SHARE_LOW) / (100 - SHARE_LOW)) * 78;

function CityCharts({ language, t }: { language: Language; t: TankerTexts }) {
  const [chosen, setChosen] = useState(months.length - 1);
  const month = months[chosen];

  function choose(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((((event.clientX - box.left) / box.width) * 340 - LEFT) / STEP);
    if (index >= 0 && index < months.length) setChosen(index);
  }

  return (
    <div className="charts">
      <p className="readout" aria-live="polite">
        <strong>{monthName(month.month, language)}</strong>
        <span>{hasNumbers(month) ? t.readout(number(month.booked), percent(share(month.delivered, month.booked))) : t.noData}</span>
      </p>

      <h3>{t.bookingsAMonth}</h3>
      <svg viewBox="0 0 340 168" role="img" aria-label={t.bookingsInWords} onPointerMove={choose} onPointerDown={choose}>
        {[100_000, 200_000, 300_000].map((value) => (
          <g key={value} className="grid">
            <path d={`M${LEFT} ${barY(value)}H340`} />
            <text x={LEFT - 5} y={barY(value) + 4} textAnchor="end">
              {number(value)}
            </text>
          </g>
        ))}
        {months.map((each, index) =>
          hasNumbers(each) ? (
            <path key={each.month} className={index === chosen ? "bar chosen" : "bar"} d={roundedBar(x(index) + 0.5, barY(each.booked), STEP - 1)} />
          ) : (
            <text key={each.month} className="gap-mark" x={x(index) + STEP / 2} y="148" textAnchor="middle">
              ×
            </text>
          ),
        )}
        <Years y={165} />
      </svg>

      <h3>{t.shareAMonth}</h3>
      <svg viewBox="0 0 340 108" role="img" aria-label={t.shareInWords} onPointerMove={choose} onPointerDown={choose}>
        {[85, 90, 95, 100].map((value) => (
          <g key={value} className="grid">
            <path d={`M${LEFT} ${shareY(value)}H340`} />
            <text x={LEFT - 5} y={shareY(value) + 4} textAnchor="end">
              {value}%
            </text>
          </g>
        ))}
        <path className="share-line" d={shareLine()} />
        {hasNumbers(month) && <circle className="share-dot" cx={x(chosen) + STEP / 2} cy={shareY(share(month.delivered, month.booked))} r="4.5" />}
        <Years y={105} />
      </svg>
    </div>
  );
}

function Years({ y }: { y: number }) {
  return (
    <g className="grid">
      {months.map((month, index) =>
        month.month.endsWith("-01") ? (
          <text key={month.month} x={x(index)} y={y}>
            {month.month.slice(0, 4)}
          </text>
        ) : null,
      )}
    </g>
  );
}

const roundedBar = (left: number, top: number, width: number) =>
  `M${left} 150V${top + 1.5}q0-1.5 1.5-1.5h${width - 3}q1.5 0 1.5 1.5V150Z`;

// The line stops at a month without data and starts again after it
function shareLine() {
  let path = "";
  let drawing = false;
  months.forEach((month, index) => {
    if (hasNumbers(month)) path += `${drawing ? "L" : "M"}${x(index) + STEP / 2} ${shareY(share(month.delivered, month.booked))}`;
    drawing = hasNumbers(month);
  });
  return path;
}
