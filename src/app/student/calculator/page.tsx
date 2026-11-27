
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Tab = "ohm" | "circuit" | "energy" | "house";
type CircuitType = "series" | "parallel";

const inputClass =
  "w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

const labelClass = "mb-2 block text-sm font-bold text-slate-700";

function NumberInput({
  label,
  value,
  onChange,
  unit,
  placeholder = "Masukkan nilai",
  min = 0,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: string;
  placeholder?: string;
  min?: number;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type="number"
          min={min}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} pr-16`}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-violet-500">
          {unit}
        </span>
      </div>
    </div>
  );
}

function ResultBox({
  title,
  formula,
  substitution,
  result,
  explanation,
}: {
  title: string;
  formula: string;
  substitution: string;
  result: string;
  explanation: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-lg">
          ✓
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Hasil Perhitungan
          </p>
          <h3 className="font-extrabold text-slate-800">{title}</h3>
        </div>
      </div>

      <p className="break-words text-3xl font-extrabold text-emerald-800">
        {result}
      </p>

      <div className="mt-5 space-y-3 text-sm">
        <div className="rounded-xl bg-white/80 p-3">
          <p className="mb-1 text-xs font-bold text-slate-500">Rumus</p>
          <p className="font-semibold text-slate-800">{formula}</p>
        </div>

        <div className="rounded-xl bg-white/80 p-3">
          <p className="mb-1 text-xs font-bold text-slate-500">Substitusi</p>
          <p className="break-words font-semibold text-slate-800">
            {substitution}
          </p>
        </div>

        <p className="leading-relaxed text-slate-600">{explanation}</p>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-violet-600">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-2xl font-extrabold text-slate-800">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) return "Tidak terdefinisi";
  return value.toLocaleString("id-ID", {
    maximumFractionDigits: 4,
  });
}

export default function StudentCalculatorPage() {
  const [activeTab, setActiveTab] = useState<Tab>("ohm");

  // HUKUM OHM
  const [ohmMode, setOhmMode] = useState("voltage");
  const [ohmCurrent, setOhmCurrent] = useState("");
  const [ohmResistance, setOhmResistance] = useState("");
  const [ohmVoltage, setOhmVoltage] = useState("");
  const [ohmCalculated, setOhmCalculated] = useState(false);
  const [ohmError, setOhmError] = useState("");

  // RANGKAIAN SERI DAN PARALEL
  const [circuitType, setCircuitType] =
    useState<CircuitType>("series");
  const [resistors, setResistors] = useState(["", ""]);
  const [circuitVoltage, setCircuitVoltage] = useState("");
  const [circuitCalculated, setCircuitCalculated] = useState(false);
  const [circuitError, setCircuitError] = useState("");

  // ENERGI DAN DAYA
  const [energyMode, setEnergyMode] = useState("power");
  const [energyVoltage, setEnergyVoltage] = useState("");
  const [energyCurrent, setEnergyCurrent] = useState("");
  const [energyPower, setEnergyPower] = useState("");
  const [energyTime, setEnergyTime] = useState("");
  const [energyCalculated, setEnergyCalculated] = useState(false);
  const [energyError, setEnergyError] = useState("");

  // KONSUMSI LISTRIK RUMAH TANGGA
  const [appliances, setAppliances] = useState([
    { id: 1, name: "Lampu", power: "10", hours: "8" },
  ]);
  const [tariff, setTariff] = useState("1444.70");
  const [houseError, setHouseError] = useState("");

  const tabs = [
    { id: "ohm" as Tab, icon: "⚡", title: "Hukum Ohm" },
    { id: "circuit" as Tab, icon: "🔌", title: "Seri & Paralel" },
    { id: "energy" as Tab, icon: "🔋", title: "Energi & Daya" },
    { id: "house" as Tab, icon: "🏠", title: "Listrik Rumah" },
  ];

  // HASIL HUKUM OHM
  const ohmResult = useMemo(() => {
    if (!ohmCalculated) return null;

    const I = Number(ohmCurrent);
    const R = Number(ohmResistance);
    const V = Number(ohmVoltage);

    if (ohmMode === "voltage") {
      if (
        ohmCurrent === "" ||
        ohmResistance === "" ||
        !Number.isFinite(I) ||
        !Number.isFinite(R) ||
        I <= 0 ||
        R <= 0
      ) return null;

      return {
        title: "Tegangan listrik",
        result: `${formatNumber(I * R)} V`,
        formula: "V = I × R",
        substitution: `V = ${formatNumber(I)} × ${formatNumber(R)} = ${formatNumber(I * R)}`,
        explanation:
          "Tegangan listrik diperoleh dari hasil perkalian kuat arus dengan hambatan.",
      };
    }

    if (ohmMode === "current") {
      if (
        ohmVoltage === "" ||
        ohmResistance === "" ||
        !Number.isFinite(V) ||
        !Number.isFinite(R) ||
        V <= 0 ||
        R <= 0
      ) return null;

      return {
        title: "Kuat arus listrik",
        result: `${formatNumber(V / R)} A`,
        formula: "I = V / R",
        substitution: `I = ${formatNumber(V)} / ${formatNumber(R)} = ${formatNumber(V / R)}`,
        explanation:
          "Kuat arus diperoleh dengan membagi tegangan terhadap hambatan listrik.",
      };
    }

    if (ohmMode === "resistance") {
      if (
        ohmVoltage === "" ||
        ohmCurrent === "" ||
        !Number.isFinite(V) ||
        !Number.isFinite(I) ||
        V <= 0 ||
        I <= 0
      ) return null;

      return {
        title: "Hambatan listrik",
        result: `${formatNumber(V / I)} Ω`,
        formula: "R = V / I",
        substitution: `R = ${formatNumber(V)} / ${formatNumber(I)} = ${formatNumber(V / I)}`,
        explanation:
          "Hambatan diperoleh dengan membagi tegangan terhadap kuat arus listrik.",
      };
    }

    return null;
  }, [
    ohmCalculated,
    ohmMode,
    ohmCurrent,
    ohmResistance,
    ohmVoltage,
  ]);

  // HASIL RANGKAIAN
  const circuitResult = useMemo(() => {
    if (!circuitCalculated || circuitVoltage === "") return null;

    const values = resistors.map(Number);
    const V = Number(circuitVoltage);

    if (
      values.length === 0 ||
      values.some(
        (value, index) =>
          resistors[index].trim() === "" ||
          !Number.isFinite(value) ||
          value <= 0
      ) ||
      !Number.isFinite(V) ||
      V <= 0
    ) return null;

    const totalResistance =
      circuitType === "series"
        ? values.reduce((sum, value) => sum + value, 0)
        : 1 / values.reduce((sum, value) => sum + 1 / value, 0);

    const totalCurrent = V / totalResistance;

    const branches = values.map((resistance) => ({
      resistance,
      current:
        circuitType === "series"
          ? totalCurrent
          : V / resistance,
      voltage:
        circuitType === "series"
          ? totalCurrent * resistance
          : V,
    }));

    const formula =
      circuitType === "series"
        ? "Rtotal = R1 + R2 + ... + Rn"
        : "1/Rtotal = 1/R1 + 1/R2 + ... + 1/Rn";

    const substitution =
      circuitType === "series"
        ? `Rtotal = ${values.map(formatNumber).join(" + ")}`
        : `1/Rtotal = ${values.map((value) => `1/${formatNumber(value)}`).join(" + ")}`;

    return {
      totalResistance,
      totalCurrent,
      branches,
      formula,
      substitution,
    };
  }, [
    circuitCalculated,
    circuitType,
    resistors,
    circuitVoltage,
  ]);

  // HASIL ENERGI DAN DAYA
  const energyResult = useMemo(() => {
    if (!energyCalculated) return null;

    const V = Number(energyVoltage);
    const I = Number(energyCurrent);
    const P = Number(energyPower);
    const t = Number(energyTime);

    if (energyMode === "power") {
      if (
        energyVoltage === "" ||
        energyCurrent === "" ||
        !Number.isFinite(V) ||
        !Number.isFinite(I) ||
        V <= 0 ||
        I <= 0
      ) return null;

      return {
        title: "Daya listrik",
        result: `${formatNumber(V * I)} W`,
        formula: "P = V × I",
        substitution: `P = ${formatNumber(V)} × ${formatNumber(I)} = ${formatNumber(V * I)}`,
        explanation:
          "Daya listrik merupakan hasil perkalian antara tegangan dan kuat arus listrik.",
      };
    }

    if (energyMode === "energy") {
      if (
        energyPower === "" ||
        energyTime === "" ||
        !Number.isFinite(P) ||
        !Number.isFinite(t) ||
        P <= 0 ||
        t <= 0
      ) return null;

      const joule = P * t * 3600;
      const kwh = (P / 1000) * t;

      return {
        title: "Energi listrik",
        result: `${formatNumber(joule)} J`,
        formula: "E = P × t",
        substitution: `E = ${formatNumber(P)} × ${formatNumber(t)} × 3.600 = ${formatNumber(joule)} J`,
        explanation: `Energi listrik yang digunakan adalah ${formatNumber(joule)} J atau ${formatNumber(kwh)} kWh. Waktu dimasukkan dalam jam.`,
      };
    }

    if (energyMode === "powerFromEnergy") {
      if (
        energyPower === "" ||
        energyTime === "" ||
        !Number.isFinite(P) ||
        !Number.isFinite(t) ||
        P <= 0 ||
        t <= 0
      ) return null;

      return {
        title: "Energi listrik",
        result: `${formatNumber(P * t)} Wh`,
        formula: "E = P × t",
        substitution: `E = ${formatNumber(P)} × ${formatNumber(t)} = ${formatNumber(P * t)}`,
        explanation:
          "Energi listrik dalam Wh diperoleh dengan mengalikan daya dalam Watt dengan waktu dalam jam.",
      };
    }

    return null;
  }, [
    energyCalculated,
    energyMode,
    energyVoltage,
    energyCurrent,
    energyPower,
    energyTime,
  ]);

  // HASIL KONSUMSI RUMAH TANGGA
  const houseResult = useMemo(() => {
    const items = appliances.map((item) => {
      const power = Number(item.power);
      const hours = Number(item.hours);

      const valid =
        item.name.trim() !== "" &&
        item.power.trim() !== "" &&
        item.hours.trim() !== "" &&
        Number.isFinite(power) &&
        Number.isFinite(hours) &&
        power > 0 &&
        hours >= 0 &&
        hours <= 24;

      const dailyKwh = valid ? (power * hours) / 1000 : 0;

      return {
        ...item,
        power,
        hours,
        valid,
        dailyKwh,
      };
    });

    const totalDaily = items.reduce(
      (sum, item) => sum + item.dailyKwh,
      0
    );

    const totalMonthly = totalDaily * 30;
    const cost = totalMonthly * Number(tariff || 0);

    return {
      items,
      totalDaily,
      totalMonthly,
      cost,
    };
  }, [appliances, tariff]);

  // FUNGSI RANGKAIAN
  function addResistor() {
    setResistors((previous) => [...previous, ""]);
    setCircuitCalculated(false);
    setCircuitError("");
  }

  function updateResistor(index: number, value: string) {
    setResistors((previous) =>
      previous.map((item, i) => (i === index ? value : item))
    );
    setCircuitCalculated(false);
  }

  function removeResistor(index: number) {
    setResistors((previous) =>
      previous.filter((_, i) => i !== index)
    );
    setCircuitCalculated(false);
  }

  function calculateCircuit() {
    setCircuitError("");

    const values = resistors.map(Number);
    const V = Number(circuitVoltage);

    if (
      circuitVoltage.trim() === "" ||
      !Number.isFinite(V) ||
      V <= 0 ||
      values.some(
        (value, index) =>
          resistors[index].trim() === "" ||
          !Number.isFinite(value) ||
          value <= 0
      )
    ) {
      setCircuitCalculated(false);
      setCircuitError(
        "Masukkan tegangan sumber dan seluruh nilai hambatan lebih besar dari nol."
      );
      return;
    }

    setCircuitCalculated(true);
  }

  // FUNGSI PERALATAN RUMAH
  function addAppliance() {
    setAppliances((previous) => [
      ...previous,
      {
        id: Date.now(),
        name: "",
        power: "",
        hours: "",
      },
    ]);
  }

  function updateAppliance(
    id: number,
    field: "name" | "power" | "hours",
    value: string
  ) {
    setAppliances((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function removeAppliance(id: number) {
    setAppliances((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function calculateHouse() {
    setHouseError("");

    const invalid = appliances.some((item) => {
      const power = Number(item.power);
      const hours = Number(item.hours);

      return (
        !item.name.trim() ||
        item.power.trim() === "" ||
        item.hours.trim() === "" ||
        !Number.isFinite(power) ||
        !Number.isFinite(hours) ||
        power <= 0 ||
        hours < 0 ||
        hours > 24
      );
    });

    if (
      invalid ||
      tariff.trim() === "" ||
      !Number.isFinite(Number(tariff)) ||
      Number(tariff) <= 0
    ) {
      setHouseError(
        "Periksa nama peralatan, daya, waktu pemakaian (0–24 jam), dan tarif listrik."
      );
      return;
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-9">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/courses"
              className="mb-3 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-pink-600"
            >
              ← Kembali ke Ruang Belajar
            </Link>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1.5px] text-violet-600">
              <span>✦</span> STUDENT WORKSPACE
            </div>

            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-800">
              Kalkulator Materi
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Kalkulator interaktif untuk memahami materi Listrik Dinamis.
            </p>
          </div>

          <Link
            href="/courses"
            className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
          >
            🏠 Ruang Belajar
          </Link>
        </header>

        {/* HERO */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f0a45f] p-7 text-white shadow-xl shadow-purple-200/60 sm:p-9">
          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-amber-200/20" />

          <div className="relative z-10 max-w-2xl">
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-bold">
              ⚡ Listrik Dinamis
            </span>

            <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">
              Hitung, Pelajari, dan Pahami!
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
              Gunakan kalkulator untuk menyelesaikan perhitungan Hukum Ohm,
              rangkaian listrik, energi, daya, hingga konsumsi listrik rumah tangga.
            </p>
          </div>

          <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 text-8xl opacity-25 lg:block">
            🧮
          </div>
        </section>

        {/* TAB NAVIGATION */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
                activeTab === tab.id
                  ? "border-violet-400 bg-gradient-to-br from-violet-100 via-white to-pink-100 shadow-lg shadow-violet-100"
                  : "border-white bg-white/80 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
              }`}
            >
              <span className="text-2xl">{tab.icon}</span>

              <p className="mt-3 text-sm font-extrabold text-slate-800">
                {tab.title}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {activeTab === tab.id
                  ? "Sedang dibuka"
                  : "Buka kalkulator"}
              </p>
            </button>
          ))}
        </section>

        {/* CONTENT */}
        <section className="rounded-[28px] border border-white bg-white/90 p-5 shadow-xl shadow-purple-100/50 sm:p-8">

          {/* HUKUM OHM */}
          {activeTab === "ohm" && (
            <>
              <SectionHeading
                eyebrow="Kalkulator 01"
                title="Hukum Ohm"
                description="Tentukan tegangan, kuat arus, atau hambatan listrik berdasarkan dua besaran yang diketahui."
              />

              <div className="mb-6 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-pink-50 p-5">
                <p className="text-sm font-bold text-violet-800">
                  Persamaan Hukum Ohm
                </p>

                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  V = I × R
                </p>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  V = Tegangan (Volt), I = Kuat arus (Ampere), R = Hambatan (Ohm).
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Besaran yang ingin dihitung
                    </label>

                    <select
                      value={ohmMode}
                      onChange={(e) => {
                        setOhmMode(e.target.value);
                        setOhmCalculated(false);
                        setOhmError("");
                      }}
                      className={inputClass}
                    >
                      <option value="voltage">Tegangan (V)</option>
                      <option value="current">Kuat Arus (I)</option>
                      <option value="resistance">Hambatan (R)</option>
                    </select>
                  </div>

                  {(ohmMode === "voltage" ||
                    ohmMode === "resistance") && (
                    <NumberInput
                      label="Kuat Arus"
                      value={ohmCurrent}
                      onChange={(v) => {
                        setOhmCurrent(v);
                        setOhmCalculated(false);
                        setOhmError("");
                      }}
                      unit="A"
                    />
                  )}

                  {(ohmMode === "voltage" ||
                    ohmMode === "current") && (
                    <NumberInput
                      label="Hambatan"
                      value={ohmResistance}
                      onChange={(v) => {
                        setOhmResistance(v);
                        setOhmCalculated(false);
                        setOhmError("");
                      }}
                      unit="Ω"
                    />
                  )}

                  {(ohmMode === "current" ||
                    ohmMode === "resistance") && (
                    <NumberInput
                      label="Tegangan"
                      value={ohmVoltage}
                      onChange={(v) => {
                        setOhmVoltage(v);
                        setOhmCalculated(false);
                        setOhmError("");
                      }}
                      unit="V"
                    />
                  )}

                  {ohmError && (
                    <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                      {ohmError}
                    </p>
                  )}

                  <button
                    onClick={() => {
                      setOhmError("");

                      const valid =
                        ohmMode === "voltage"
                          ? ohmCurrent !== "" &&
                            ohmResistance !== "" &&
                            Number(ohmCurrent) > 0 &&
                            Number(ohmResistance) > 0
                          : ohmMode === "current"
                            ? ohmVoltage !== "" &&
                              ohmResistance !== "" &&
                              Number(ohmVoltage) > 0 &&
                              Number(ohmResistance) > 0
                            : ohmVoltage !== "" &&
                              ohmCurrent !== "" &&
                              Number(ohmVoltage) > 0 &&
                              Number(ohmCurrent) > 0;

                      if (!valid) {
                        setOhmCalculated(false);
                        setOhmError(
                          "Masukkan kedua besaran dengan nilai lebih besar dari nol."
                        );
                        return;
                      }

                      setOhmCalculated(true);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    ⚡ Hitung Sekarang
                  </button>
                </div>

                <div>
                  {ohmResult ? (
                    <ResultBox {...ohmResult} />
                  ) : (
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/50 p-6 text-center">
                      <span className="text-5xl">🧮</span>

                      <h3 className="mt-4 font-extrabold text-slate-700">
                        Hasil Perhitungan
                      </h3>

                      <p className="mt-2 max-w-xs text-sm text-slate-500">
                        Masukkan dua besaran yang diketahui, lalu tekan tombol hitung.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* RANGKAIAN SERI DAN PARALEL */}
          {activeTab === "circuit" && (
            <>
              <SectionHeading
                eyebrow="Kalkulator 02"
                title="Rangkaian Seri dan Paralel"
                description="Hitung hambatan pengganti, arus total, tegangan total, serta besaran pada setiap resistor."
              />

              <div className="mb-6 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setCircuitType("series");
                    setCircuitCalculated(false);
                    setCircuitError("");
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    circuitType === "series"
                      ? "border-pink-300 bg-pink-50 shadow-md"
                      : "border-slate-200 bg-white hover:bg-pink-50"
                  }`}
                >
                  <span className="text-2xl">➖</span>
                  <p className="mt-2 font-extrabold text-slate-800">
                    Seri
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Satu jalur arus
                  </p>
                </button>

                <button
                  onClick={() => {
                    setCircuitType("parallel");
                    setCircuitCalculated(false);
                    setCircuitError("");
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    circuitType === "parallel"
                      ? "border-blue-300 bg-blue-50 shadow-md"
                      : "border-slate-200 bg-white hover:bg-blue-50"
                  }`}
                >
                  <span className="text-2xl">⑂</span>
                  <p className="mt-2 font-extrabold text-slate-800">
                    Paralel
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Bercabang
                  </p>
                </button>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Daftar Hambatan
                    </label>

                    <div className="space-y-3">
                      {resistors.map((value, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-sm font-extrabold text-pink-700">
                            R{index + 1}
                          </div>

                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={value}
                            onChange={(e) =>
                              updateResistor(index, e.target.value)
                            }
                            placeholder="Nilai hambatan"
                            className={inputClass}
                          />

                          <span className="text-sm font-bold text-slate-500">
                            Ω
                          </span>

                          {resistors.length > 1 && (
                            <button
                              onClick={() => removeResistor(index)}
                              className="rounded-lg bg-rose-50 px-3 py-2 text-rose-600 hover:bg-rose-100"
                              aria-label={`Hapus resistor ${index + 1}`}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={addResistor}
                      className="mt-3 rounded-xl border border-dashed border-pink-300 bg-pink-50 px-4 py-2.5 text-sm font-bold text-pink-700 hover:bg-pink-100"
                    >
                      + Tambah Hambatan
                    </button>
                  </div>

                  <NumberInput
                    label="Tegangan Sumber"
                    value={circuitVoltage}
                    onChange={(v) => {
                      setCircuitVoltage(v);
                      setCircuitCalculated(false);
                      setCircuitError("");
                    }}
                    unit="V"
                  />

                  {circuitError && (
                    <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                      {circuitError}
                    </p>
                  )}

                  <button
                    onClick={calculateCircuit}
                    className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:-translate-y-0.5"
                  >
                    🔌 Hitung Rangkaian
                  </button>
                </div>

                <div>
                  {circuitResult ? (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-50 via-white to-orange-50 p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-pink-600">
                          Hambatan Total
                        </p>

                        <p className="mt-2 text-3xl font-extrabold text-pink-800">
                          {formatNumber(circuitResult.totalResistance)} Ω
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-white p-3">
                            <p className="text-xs text-slate-500">
                              Tegangan Total
                            </p>
                            <p className="mt-1 font-extrabold text-slate-800">
                              {formatNumber(Number(circuitVoltage))} V
                            </p>
                          </div>

                          <div className="rounded-xl bg-white p-3">
                            <p className="text-xs text-slate-500">
                              Arus Total
                            </p>
                            <p className="mt-1 font-extrabold text-slate-800">
                              {formatNumber(circuitResult.totalCurrent)} A
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 p-4">
                        <p className="font-extrabold text-slate-800">
                          Rumus dan Substitusi
                        </p>

                        <p className="mt-3 text-sm text-slate-500">
                          Rumus hambatan pengganti
                        </p>

                        <p className="mt-1 break-words font-bold text-violet-700">
                          {circuitResult.formula}
                        </p>

                        <p className="mt-3 text-sm text-slate-500">
                          Substitusi
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                          {circuitResult.substitution}
                        </p>

                        <p className="mt-3 text-sm text-slate-500">
                          Arus total = Tegangan total / Hambatan total
                        </p>

                        <p className="mt-1 text-sm font-bold text-violet-700">
                          I = {formatNumber(Number(circuitVoltage))} /{" "}
                          {formatNumber(circuitResult.totalResistance)} ={" "}
                          {formatNumber(circuitResult.totalCurrent)} A
                        </p>
                      </div>

                      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
                        <p className="mb-3 font-extrabold text-blue-900">
                          Rincian Setiap Hambatan
                        </p>

                        {circuitResult.branches.map((branch, index) => (
                          <div
                            key={index}
                            className="mb-2 rounded-xl bg-white p-3 last:mb-0"
                          >
                            <p className="font-bold text-slate-800">
                              R{index + 1} = {formatNumber(branch.resistance)} Ω
                            </p>

                            <p className="mt-1 text-xs text-slate-600">
                              Tegangan: {formatNumber(branch.voltage)} V
                            </p>

                            <p className="text-xs text-slate-600">
                              Arus: {formatNumber(branch.current)} A
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/40 p-6 text-center">
                      <span className="text-5xl">🔌</span>

                      <h3 className="mt-4 font-extrabold text-slate-700">
                        Hasil Rangkaian
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Masukkan nilai hambatan dan tegangan sumber untuk menghitung rangkaian.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ENERGI DAN DAYA */}
          {activeTab === "energy" && (
            <>
              <SectionHeading
                eyebrow="Kalkulator 03"
                title="Energi dan Daya Listrik"
                description="Hitung daya listrik berdasarkan tegangan dan arus, atau energi listrik berdasarkan daya dan waktu pemakaian."
              />

              <div className="mb-6 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-5">
                <p className="text-sm font-bold text-blue-800">
                  Persamaan yang digunakan
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-slate-500">Daya</p>
                    <p className="mt-1 text-2xl font-extrabold text-blue-700">
                      P = V × I
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4">
                    <p className="text-xs text-slate-500">Energi</p>
                    <p className="mt-1 text-2xl font-extrabold text-cyan-700">
                      E = P × t
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Jenis Perhitungan
                    </label>

                    <select
                      value={energyMode}
                      onChange={(e) => {
                        setEnergyMode(e.target.value);
                        setEnergyCalculated(false);
                        setEnergyError("");
                      }}
                      className={inputClass}
                    >
                      <option value="power">
                        Menghitung Daya (P = V × I)
                      </option>
                      <option value="energy">
                        Menghitung Energi (E dalam Joule)
                      </option>
                      <option value="powerFromEnergy">
                        Energi dalam Wh (E = P × t)
                      </option>
                    </select>
                  </div>

                  {energyMode === "power" && (
                    <>
                      <NumberInput
                        label="Tegangan"
                        value={energyVoltage}
                        onChange={(v) => {
                          setEnergyVoltage(v);
                          setEnergyCalculated(false);
                          setEnergyError("");
                        }}
                        unit="V"
                      />

                      <NumberInput
                        label="Kuat Arus"
                        value={energyCurrent}
                        onChange={(v) => {
                          setEnergyCurrent(v);
                          setEnergyCalculated(false);
                          setEnergyError("");
                        }}
                        unit="A"
                      />
                    </>
                  )}

                  {energyMode !== "power" && (
                    <>
                      <NumberInput
                        label="Daya"
                        value={energyPower}
                        onChange={(v) => {
                          setEnergyPower(v);
                          setEnergyCalculated(false);
                          setEnergyError("");
                        }}
                        unit="W"
                      />

                      <NumberInput
                        label="Waktu Pemakaian"
                        value={energyTime}
                        onChange={(v) => {
                          setEnergyTime(v);
                          setEnergyCalculated(false);
                          setEnergyError("");
                        }}
                        unit="Jam"
                      />
                    </>
                  )}

                  {energyError && (
                    <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                      {energyError}
                    </p>
                  )}

                  <button
                    onClick={() => {
                      setEnergyError("");

                      const valid =
                        energyMode === "power"
                          ? energyVoltage !== "" &&
                            energyCurrent !== "" &&
                            Number(energyVoltage) > 0 &&
                            Number(energyCurrent) > 0
                          : energyPower !== "" &&
                            energyTime !== "" &&
                            Number(energyPower) > 0 &&
                            Number(energyTime) > 0;

                      if (!valid) {
                        setEnergyCalculated(false);
                        setEnergyError(
                          "Masukkan seluruh nilai dengan angka lebih besar dari nol."
                        );
                        return;
                      }

                      setEnergyCalculated(true);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5"
                  >
                    🔋 Hitung Energi dan Daya
                  </button>
                </div>

                <div>
                  {energyResult ? (
                    <ResultBox {...energyResult} />
                  ) : (
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-6 text-center">
                      <span className="text-5xl">🔋</span>

                      <h3 className="mt-4 font-extrabold text-slate-700">
                        Hasil Perhitungan
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Isi besaran yang diketahui untuk mendapatkan hasil perhitungan.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* KONSUMSI LISTRIK RUMAH TANGGA */}
          {activeTab === "house" && (
            <>
              <SectionHeading
                eyebrow="Kalkulator 04"
                title="Konsumsi Listrik Rumah Tangga"
                description="Hitung estimasi penggunaan energi listrik per hari dan per bulan, serta perkiraan biaya pemakaian."
              />

              <div className="mb-6 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
                <p className="text-sm font-bold text-emerald-800">
                  Cara menghitung energi listrik
                </p>

                <p className="mt-2 text-xl font-extrabold text-emerald-700">
                  E = (P × t) / 1000
                </p>

                <p className="mt-2 text-xs text-slate-600">
                  P dalam Watt, t dalam jam, dan E dalam kWh.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-extrabold text-slate-800">
                    Daftar Peralatan Listrik
                  </h3>

                  <button
                    onClick={addAppliance}
                    className="rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-200"
                  >
                    + Tambah Peralatan
                  </button>
                </div>

                {appliances.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid gap-3 rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-4">
                      <label className={labelClass}>
                        Nama Peralatan
                      </label>

                      <input
                        value={item.name}
                        onChange={(e) =>
                          updateAppliance(item.id, "name", e.target.value)
                        }
                        placeholder="Contoh: Lampu"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className={labelClass}>Daya (W)</label>

                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.power}
                        onChange={(e) =>
                          updateAppliance(item.id, "power", e.target.value)
                        }
                        placeholder="Contoh: 10"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className={labelClass}>
                        Waktu (Jam/Hari)
                      </label>

                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="any"
                        value={item.hours}
                        onChange={(e) =>
                          updateAppliance(item.id, "hours", e.target.value)
                        }
                        placeholder="Contoh: 8"
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-end sm:col-span-2">
                      <button
                        onClick={() => removeAppliance(item.id)}
                        disabled={appliances.length === 1}
                        className="w-full rounded-xl border border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="sm:col-span-12">
                      <p className="text-xs text-slate-500">
                        Peralatan {index + 1}:{" "}
                        {item.name.trim() || "Belum diberi nama"}
                      </p>
                    </div>
                  </div>
                ))}

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <label className="text-sm font-bold text-amber-900">
                    Tarif listrik
                  </label>

                  <p className="mb-2 mt-1 text-xs text-amber-800">
                    Masukkan tarif listrik per kWh sesuai golongan atau tagihan yang digunakan.
                  </p>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-amber-700">
                      Rp
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={tariff}
                      onChange={(e) => setTariff(e.target.value)}
                      className={`${inputClass} pl-12`}
                    />
                  </div>
                </div>

                {houseError && (
                  <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                    {houseError}
                  </p>
                )}

                <button
                  onClick={calculateHouse}
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5"
                >
                  🏠 Hitung Konsumsi Listrik
                </button>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100 to-white p-5">
                    <p className="text-xs font-bold text-emerald-700">
                      Energi Harian
                    </p>

                    <p className="mt-2 break-words text-2xl font-extrabold text-emerald-900">
                      {formatNumber(houseResult.totalDaily)} kWh
                    </p>
                  </div>

                  <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-100 to-white p-5">
                    <p className="text-xs font-bold text-blue-700">
                      Energi Bulanan
                    </p>

                    <p className="mt-2 break-words text-2xl font-extrabold text-blue-900">
                      {formatNumber(houseResult.totalMonthly)} kWh
                    </p>
                  </div>

                  <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-100 to-white p-5">
                    <p className="text-xs font-bold text-orange-700">
                      Estimasi Biaya Bulanan
                    </p>

                    <p className="mt-2 break-words text-xl font-extrabold text-orange-900">
                      Rp {formatNumber(houseResult.cost)}
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="bg-slate-50 px-4 py-3">
                    <h3 className="font-extrabold text-slate-800">
                      Rincian Konsumsi Energi
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-white text-xs text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Peralatan</th>
                          <th className="px-4 py-3">Daya</th>
                          <th className="px-4 py-3">Jam/Hari</th>
                          <th className="px-4 py-3">kWh/Hari</th>
                          <th className="px-4 py-3">kWh/Bulan</th>
                        </tr>
                      </thead>

                      <tbody>
                        {houseResult.items.map((item) => (
                          <tr
                            key={item.id}
                            className="border-t border-slate-100"
                          >
                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {item.name.trim() || "-"}
                            </td>

                            <td className="px-4 py-3">
                              {item.power} W
                            </td>

                            <td className="px-4 py-3">
                              {item.hours} jam
                            </td>

                            <td className="px-4 py-3 font-semibold text-emerald-700">
                              {item.valid
                                ? formatNumber(item.dailyKwh)
                                : "-"}
                            </td>

                            <td className="px-4 py-3 font-semibold text-blue-700">
                              {item.valid
                                ? formatNumber(item.dailyKwh * 30)
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-5">
                  <h3 className="font-extrabold text-violet-900">
                    💡 Rekomendasi Penggunaan Listrik
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    Rekomendasi berikut dihitung berdasarkan peralatan yang memiliki data daya dan waktu pemakaian valid.
                  </p>

                  {houseResult.items.some((item) => item.valid) ? (
                    <div className="mt-4 space-y-3">
                      {houseResult.items
                        .filter((item) => item.valid)
                        .sort((a, b) => b.dailyKwh - a.dailyKwh)
                        .slice(0, 3)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl border border-violet-100 bg-white p-3"
                          >
                            <p className="font-bold text-slate-800">
                              {item.name.trim() || "Peralatan tanpa nama"}
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              Konsumsi {formatNumber(item.dailyKwh)} kWh per hari.
                              {item.hours > 0
                                ? ` Evaluasi durasi pemakaian ${item.hours} jam sehari dan matikan saat tidak diperlukan.`
                                : " Peralatan ini tidak digunakan dalam perhitungan harian."}
                            </p>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      Masukkan data daya dan waktu pemakaian untuk mendapatkan rekomendasi.
                    </p>
                  )}

                  <p className="mt-4 text-xs leading-relaxed text-slate-500">
                    Catatan: estimasi biaya belum memasukkan pajak, biaya administrasi,
                    atau komponen tagihan lain. Hasil bergantung pada tarif yang dimasukkan.
                  </p>
                </div>
              </div>
            </>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-10 pb-5 text-center">
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>

          <Link
            href="/courses"
            className="mt-3 inline-block text-xs font-bold text-violet-600 transition hover:text-pink-600"
          >
            Kembali ke Ruang Belajar
          </Link>
        </footer>
      </div>
    </main>
  );
}
