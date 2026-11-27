
"use client";

import { useState, type DragEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type PartType = "battery" | "resistor" | "switch" | "ammeter" | "voltmeter";

type Part = {
  id: string;
  type: PartType;
  x: number;
  y: number;
  value: number;
  closed: boolean;
};

type Wire = {
  from: string;
  to: string;
};

type Reading = {
  voltage: number | null;
  current: number | null;
};

type ExperimentObservation = {
  id: string;
  voltage: number;
  resistance: number;
  current: number;
  resistorVoltage: number;
  resistorId: string;
  circuitType: "series" | "parallel";
  createdAt: string;
};

const PART_INFO: Record<PartType, { name: string; description: string }> = {
  battery: { name: "Baterai DC", description: "Sumber tegangan" },
  resistor: { name: "Resistor", description: "Hambatan listrik" },
  switch: { name: "Sakelar", description: "Pengendali rangkaian" },
  ammeter: { name: "Amperemeter", description: "Pengukur arus" },
  voltmeter: { name: "Voltmeter", description: "Pengukur tegangan" },
};

const CANVAS_WIDTH = 1100;
const CANVAS_HEIGHT = 580;

function makePart(
  id: string,
  type: PartType,
  x: number,
  y: number,
  value = 12
): Part {
  return { id, type, x, y, value, closed: true };
}

function createPreset(mode: "series" | "parallel") {
  if (mode === "series") {
    const parts = [
      makePart("battery", "battery", 40, 170, 12),
      makePart("switch", "switch", 240, 170),
      makePart("ammeter", "ammeter", 440, 170),
      makePart("r1", "resistor", 640, 170, 4),
      makePart("r2", "resistor", 840, 170, 6),
      makePart("voltmeter", "voltmeter", 640, 360),
    ];

    const wires: Wire[] = [
      { from: "battery-L", to: "switch-L" },
      { from: "switch-R", to: "ammeter-L" },
      { from: "ammeter-R", to: "r1-L" },
      { from: "r1-R", to: "r2-L" },
      { from: "r2-R", to: "battery-R" },
      { from: "voltmeter-L", to: "r1-L" },
      { from: "voltmeter-R", to: "r1-R" },
    ];

    return { parts, wires };
  }

  const parts = [
    makePart("battery", "battery", 40, 200, 12),
    makePart("switch", "switch", 240, 200),
    makePart("ammeter", "ammeter", 440, 200),
    makePart("r1", "resistor", 670, 80, 4),
    makePart("r2", "resistor", 670, 340, 6),
    makePart("voltmeter", "voltmeter", 880, 80),
  ];

  const wires: Wire[] = [
    { from: "battery-L", to: "switch-L" },
    { from: "switch-R", to: "ammeter-L" },
    { from: "ammeter-R", to: "r1-L" },
    { from: "ammeter-R", to: "r2-L" },
    { from: "r1-R", to: "battery-R" },
    { from: "r2-R", to: "battery-R" },
    { from: "voltmeter-L", to: "r1-L" },
    { from: "voltmeter-R", to: "r1-R" },
  ];

  return { parts, wires };
}

function terminalId(partId: string, side: "L" | "R") {
  return `${partId}-${side}`;
}

function solveLinearSystem(matrix: number[][], rhs: number[]) {
  const n = rhs.length;
  const a = matrix.map((row, i) => [...row, rhs[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;

    for (let row = col + 1; row < n; row++) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) {
        pivot = row;
      }
    }

    if (Math.abs(a[pivot][col]) < 1e-10) return null;

    [a[col], a[pivot]] = [a[pivot], a[col]];

    const divisor = a[col][col];

    for (let j = col; j <= n; j++) {
      a[col][j] /= divisor;
    }

    for (let row = 0; row < n; row++) {
      if (row === col) continue;

      const factor = a[row][col];

      for (let j = col; j <= n; j++) {
        a[row][j] -= factor * a[col][j];
      }
    }
  }

  return a.map((row) => row[n]);
}

function solveCircuit(parts: Part[], wires: Wire[]) {
  const readings: Record<string, Reading> = {};
  const battery = parts.find((p) => p.type === "battery");

  if (!battery) {
    return { readings, error: "Tambahkan baterai ke area eksperimen." };
  }

  const parent: Record<string, string> = {};

  parts.forEach((part) => {
    parent[terminalId(part.id, "L")] = terminalId(part.id, "L");
    parent[terminalId(part.id, "R")] = terminalId(part.id, "R");
  });

  function find(id: string): string {
    if (parent[id] === id) return id;
    parent[id] = find(parent[id]);
    return parent[id];
  }

  function union(a: string, b: string) {
    const rootA = find(a);
    const rootB = find(b);

    if (rootA !== rootB) parent[rootB] = rootA;
  }

  wires.forEach((wire) => {
    if (parent[wire.from] && parent[wire.to]) {
      union(wire.from, wire.to);
    }
  });

  const batteryLeft = find(terminalId(battery.id, "L"));
  const batteryRight = find(terminalId(battery.id, "R"));

  if (batteryLeft === batteryRight) {
    return {
      readings,
      error: "Terdeteksi hubungan singkat pada baterai. Periksa kabel!",
    };
  }

  const activeParts = parts.filter(
    (p) => p.type !== "voltmeter" && !(p.type === "switch" && !p.closed)
  );

  const adjacency: Record<string, string[]> = {};

  activeParts.forEach((part) => {
    const a = find(terminalId(part.id, "L"));
    const b = find(terminalId(part.id, "R"));

    if (!adjacency[a]) adjacency[a] = [];
    if (!adjacency[b]) adjacency[b] = [];

    adjacency[a].push(b);
    adjacency[b].push(a);
  });

  const reachable = new Set<string>();
  const queue = [batteryLeft];

  while (queue.length) {
    const current = queue.shift()!;

    if (reachable.has(current)) continue;

    reachable.add(current);

    (adjacency[current] || []).forEach((next) => {
      if (!reachable.has(next)) queue.push(next);
    });
  }

  const nodes = [...reachable];

  if (!reachable.has(batteryRight)) {
    return {
      readings,
      error: "Rangkaian belum terhubung. Periksa kabel dan sakelar.",
    };
  }

  const ground = batteryRight;
  const variableNodes = nodes.filter((node) => node !== ground);
  const nodeIndex: Record<string, number> = {};

  variableNodes.forEach((node, index) => {
    nodeIndex[node] = index;
  });

  const sourceIndex = variableNodes.length;
  const size = variableNodes.length + 1;
  const matrix = Array.from({ length: size }, () => Array(size).fill(0));
  const rhs = Array(size).fill(0);

  function indexOf(node: string) {
    return node === ground ? -1 : nodeIndex[node];
  }

  function addConductance(a: string, b: string, resistance: number) {
    const ia = indexOf(a);
    const ib = indexOf(b);
    const conductance = 1 / resistance;

    if (ia === ib) return;

    if (ia !== -1) matrix[ia][ia] += conductance;
    if (ib !== -1) matrix[ib][ib] += conductance;

    if (ia !== -1 && ib !== -1) {
      matrix[ia][ib] -= conductance;
      matrix[ib][ia] -= conductance;
    }
  }

  activeParts.forEach((part) => {
    const a = find(terminalId(part.id, "L"));
    const b = find(terminalId(part.id, "R"));

    if (!reachable.has(a) || !reachable.has(b)) return;

    if (part.type === "battery") {
      const ia = indexOf(a);
      const ib = indexOf(b);

      if (ia !== -1) {
        matrix[ia][sourceIndex] += 1;
        matrix[sourceIndex][ia] += 1;
      }

      if (ib !== -1) {
        matrix[ib][sourceIndex] -= 1;
        matrix[sourceIndex][ib] -= 1;
      }

      rhs[sourceIndex] += part.value;
    }

    if (part.type === "resistor") {
      if (a !== b) addConductance(a, b, Math.max(part.value, 0.1));
    }

    if (part.type === "ammeter" || part.type === "switch") {
      if (a !== b) addConductance(a, b, 0.001);
    }
  });

  const solution = solveLinearSystem(matrix, rhs);

  if (!solution) {
    return {
      readings,
      error:
        "Rangkaian belum membentuk lintasan tertutup atau ada komponen yang belum tersambung.",
    };
  }

  const voltageAt = (node: string) => {
    if (node === ground) return 0;
    if (nodeIndex[node] === undefined) return null;
    return solution[nodeIndex[node]];
  };

  parts.forEach((part) => {
    const a = find(terminalId(part.id, "L"));
    const b = find(terminalId(part.id, "R"));
    const va = voltageAt(a);
    const vb = voltageAt(b);

    if (va === null || vb === null) {
      readings[part.id] = { voltage: null, current: null };
      return;
    }

    const voltage = Math.abs(va - vb);
    let current: number | null = null;

    if (part.type === "resistor") {
      current = voltage / Math.max(part.value, 0.1);
    }

    if (part.type === "ammeter") current = voltage / 0.001;
    if (part.type === "switch" && part.closed) current = voltage / 0.001;
    if (part.type === "voltmeter") current = 0;

    readings[part.id] = { voltage, current };
  });

  return { readings, error: "" };
}

function BatteryVisual({ value }: { value: number }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className="mr-1 text-xs font-black text-red-600">+</span>
      <div className="relative flex h-11 w-[88px] items-center justify-center rounded-md border-2 border-slate-500 bg-gradient-to-b from-slate-200 via-white to-slate-300 shadow-md">
        <div className="absolute -left-2 h-5 w-2 rounded-l-sm bg-slate-500" />
        <div className="absolute -right-2 h-5 w-2 rounded-r-sm bg-slate-500" />
        <div className="text-center">
          <div className="text-[9px] font-black tracking-widest text-slate-600">
            NEXORA CELL
          </div>
          <div className="text-sm font-black text-slate-800">{value} V</div>
        </div>
        <div className="absolute bottom-0 left-2 right-2 h-1 rounded bg-slate-400/50" />
      </div>
      <span className="ml-1 text-xs font-black text-slate-700">−</span>
    </div>
  );
}

function ResistorVisual() {
  return (
    <div className="flex h-full w-full items-center justify-center px-2">
      <div className="h-[3px] flex-1 bg-slate-500" />
      <div className="relative flex h-8 w-[76px] items-center justify-center rounded-full border border-amber-800 bg-gradient-to-b from-amber-100 via-amber-300 to-amber-100 shadow">
        <div className="absolute left-3 h-full w-[6px] bg-amber-900" />
        <div className="absolute left-7 h-full w-[6px] bg-red-600" />
        <div className="absolute left-11 h-full w-[6px] bg-orange-700" />
        <div className="absolute right-2 h-full w-[5px] bg-yellow-500" />
      </div>
      <div className="h-[3px] flex-1 bg-slate-500" />
    </div>
  );
}

function SwitchVisual({ closed }: { closed: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center px-3">
      <div className="relative flex h-10 w-[94px] items-center justify-between rounded-lg border-2 border-slate-400 bg-gradient-to-b from-slate-100 to-slate-300 px-3 shadow-inner">
        <div className="h-3 w-3 rounded-full border-2 border-slate-500 bg-slate-700" />
        <div
          className="absolute left-[23px] top-[15px] h-[5px] w-[49px] origin-left rounded-full bg-slate-600 shadow"
          style={{ transform: closed ? "rotate(0deg)" : "rotate(-28deg)" }}
        />
        <div className="h-3 w-3 rounded-full border-2 border-slate-500 bg-slate-700" />
        <span className="absolute -bottom-4 left-0 right-0 text-center text-[8px] font-bold text-slate-500">
          {closed ? "ON" : "OFF"}
        </span>
      </div>
    </div>
  );
}

function MeterVisual({
  type,
  value,
}: {
  type: "ammeter" | "voltmeter";
  value: number | null;
}) {
  const unit = type === "ammeter" ? "A" : "V";
  const letter = type === "ammeter" ? "A" : "V";

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative flex h-[67px] w-[105px] flex-col items-center justify-center rounded-xl border-2 border-slate-500 bg-gradient-to-b from-slate-200 to-slate-400 shadow-lg">
        <div className="absolute -top-1 left-5 h-2 w-3 rounded-t bg-red-600" />
        <div className="absolute -top-1 right-5 h-2 w-3 rounded-t bg-black" />
        <div className="rounded-md border-2 border-slate-700 bg-[#182B28] px-3 py-1 shadow-inner">
          <span className="font-mono text-base font-black tracking-wider text-green-300">
            {value == null ? "---" : value.toFixed(2)} {unit}
          </span>
        </div>
        <div className="mt-1 flex w-full items-center justify-between px-3">
          <span className="text-[8px] font-black text-slate-700">
            DIGITAL {letter}
          </span>
          <span className="h-2 w-2 rounded-full bg-red-500 shadow" />
        </div>
      </div>
    </div>
  );
}

function ComponentVisual({ part, reading }: { part: Part; reading?: Reading }) {
  if (part.type === "battery") return <BatteryVisual value={part.value} />;
  if (part.type === "resistor") return <ResistorVisual />;
  if (part.type === "switch") return <SwitchVisual closed={part.closed} />;

  if (part.type === "ammeter" || part.type === "voltmeter") {
    const value =
      part.type === "ammeter"
        ? reading?.current ?? null
        : reading?.voltage ?? null;

    return <MeterVisual type={part.type} value={value} />;
  }

  return null;
}

export default function SimulationPage() {
  const params = useParams();
  const courseId = params?.id;

  const backHref =
    typeof courseId === "string" ? `/courses/${courseId}` : "/courses";

  const initial = createPreset("series");

  const [parts, setParts] = useState<Part[]>(initial.parts);
  const [wires, setWires] = useState<Wire[]>(initial.wires);
  const [selectedTerminal, setSelectedTerminal] = useState<string | null>(null);
  const [notice, setNotice] = useState(
    "Rangkaian seri contoh sudah disiapkan. Silakan bereksperimen!"
  );
  const [mode, setMode] = useState<"series" | "parallel">("series");

  const [observations, setObservations] = useState<ExperimentObservation[]>([]);
  const [aiDiscussion, setAiDiscussion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const [selectedResistorId, setSelectedResistorId] = useState("r1");

  const result = solveCircuit(parts, wires);

  const resistors = parts.filter((part) => part.type === "resistor");

  const selectedResistor =
    resistors.find((part) => part.id === selectedResistorId) || resistors[0];

  const battery = parts.find((part) => part.type === "battery");

  const meters = parts.filter(
    (part) => part.type === "ammeter" || part.type === "voltmeter"
  );

  const currentCanFlow =
    !result.error &&
    !parts.some((part) => part.type === "switch" && !part.closed);

  function updatePart(id: string, changes: Partial<Part>) {
    setParts((old) =>
      old.map((part) => (part.id === id ? { ...part, ...changes } : part))
    );
  }

  function addPart(type: PartType) {
    if (type === "battery" && parts.some((p) => p.type === "battery")) {
      setNotice("Untuk versi ini, gunakan satu baterai dalam satu rangkaian.");
      return;
    }

    const count = parts.length;

    const newPart = makePart(
      `part-${Date.now()}-${count}`,
      type,
      100 + (count % 4) * 210,
      80 + Math.floor(count / 4) * 140,
      type === "battery" ? 12 : 5
    );

    setParts((old) => [...old, newPart]);

    if (type === "resistor") {
      setSelectedResistorId(newPart.id);
    }

    setNotice(
      `${PART_INFO[type].name} ditambahkan. Hubungkan terminalnya dengan kabel.`
    );
  }

  function removePart(id: string) {
    const removed = parts.find((part) => part.id === id);

    setParts((old) => old.filter((p) => p.id !== id));

    setWires((old) =>
      old.filter(
        (w) =>
          !w.from.startsWith(`${id}-`) &&
          !w.to.startsWith(`${id}-`)
      )
    );

    if (removed?.type === "resistor" && selectedResistorId === id) {
      const nextResistor = parts.find(
        (part) => part.type === "resistor" && part.id !== id
      );
      setSelectedResistorId(nextResistor?.id || "");
    }

    setSelectedTerminal(null);
    setNotice("Komponen dihapus.");
  }

  function handleTerminalClick(id: string) {
    if (!selectedTerminal) {
      setSelectedTerminal(id);
      setNotice("Sekarang pilih terminal kedua untuk menghubungkan kabel.");
      return;
    }

    if (selectedTerminal === id) {
      setSelectedTerminal(null);
      setNotice("Pemilihan terminal dibatalkan.");
      return;
    }

    const exists = wires.some(
      (w) =>
        (w.from === selectedTerminal && w.to === id) ||
        (w.from === id && w.to === selectedTerminal)
    );

    if (exists) {
      setNotice("Kabel antara kedua terminal tersebut sudah ada.");
      setSelectedTerminal(null);
      return;
    }

    setWires((old) => [...old, { from: selectedTerminal, to: id }]);
    setSelectedTerminal(null);
    setNotice("Kabel berhasil dipasang!");
  }

  function loadPreset(nextMode: "series" | "parallel") {
    const preset = createPreset(nextMode);

    setParts(preset.parts);
    setWires(preset.wires);
    setMode(nextMode);
    setSelectedTerminal(null);
    setSelectedResistorId("r1");
    setObservations([]);
    setAiDiscussion("");
    setAiError("");

    setNotice(
      `Contoh rangkaian ${nextMode === "series" ? "seri" : "paralel"} berhasil dimuat.`
    );
  }

  function clearWorkspace() {
    setParts([]);
    setWires([]);
    setSelectedTerminal(null);
    setSelectedResistorId("");
    setObservations([]);
    setAiDiscussion("");
    setAiError("");
    setNotice("Area eksperimen dikosongkan. Silakan susun rangkaian sendiri.");
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();

    const data = event.dataTransfer.getData("text/plain");
    const rect = event.currentTarget.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(CANVAS_WIDTH - 160, event.clientX - rect.left - 75)
    );

    const y = Math.max(
      0,
      Math.min(CANVAS_HEIGHT - 100, event.clientY - rect.top - 42)
    );

    if (data.startsWith("new:")) {
      const type = data.replace("new:", "") as PartType;

      if (type === "battery" && parts.some((p) => p.type === "battery")) {
        setNotice("Untuk versi ini, gunakan satu baterai dalam satu rangkaian.");
        return;
      }

      const newPart = makePart(
        `part-${Date.now()}-${parts.length}`,
        type,
        x,
        y,
        type === "battery" ? 12 : 5
      );

      setParts((old) => [...old, newPart]);

      if (type === "resistor") {
        setSelectedResistorId(newPart.id);
      }

      setNotice(`${PART_INFO[type].name} ditambahkan.`);
      return;
    }

    if (data.startsWith("move:")) {
      const id = data.replace("move:", "");
      updatePart(id, { x, y });
    }
  }

  function terminalPosition(part: Part, side: "L" | "R") {
    return {
      x: part.x + (side === "L" ? 0 : 150),
      y: part.y + 42,
    };
  }

  function getWirePath(wire: Wire) {
    const fromId = wire.from.slice(0, wire.from.lastIndexOf("-"));
    const fromSide = wire.from.slice(
      wire.from.lastIndexOf("-") + 1
    ) as "L" | "R";

    const toId = wire.to.slice(0, wire.to.lastIndexOf("-"));
    const toSide = wire.to.slice(
      wire.to.lastIndexOf("-") + 1
    ) as "L" | "R";

    const fromPart = parts.find((p) => p.id === fromId);
    const toPart = parts.find((p) => p.id === toId);

    if (!fromPart || !toPart) return "";

    const a = terminalPosition(fromPart, fromSide);
    const b = terminalPosition(toPart, toSide);

    if (Math.abs(a.x - b.x) > 450 && Math.abs(a.y - b.y) < 10) {
      return `M ${a.x} ${a.y} L ${a.x} 55 L ${b.x} 55 L ${b.x} ${b.y}`;
    }

    if (Math.abs(a.y - b.y) < 5) {
      return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
    }

    const middle = (a.x + b.x) / 2;

    return `M ${a.x} ${a.y} L ${middle} ${a.y} L ${middle} ${b.y} L ${b.x} ${b.y}`;
  }

  function saveObservation() {
    if (result.error) {
      setNotice("Perbaiki rangkaian sebelum menyimpan pengamatan.");
      return;
    }

    if (!battery || !selectedResistor) {
      setNotice("Pastikan baterai dan resistor tersedia.");
      return;
    }

    const reading = result.readings[selectedResistor.id];

    if (
      reading?.current == null ||
      reading.voltage == null ||
      !Number.isFinite(reading.current) ||
      !Number.isFinite(reading.voltage)
    ) {
      setNotice("Hasil pengukuran resistor belum valid.");
      return;
    }

    if (!currentCanFlow) {
      setNotice("Tutup sakelar sebelum menyimpan pengamatan.");
      return;
    }

    const observation: ExperimentObservation = {
      id: `${Date.now()}-${observations.length}`,
      voltage: battery.value,
      resistance: selectedResistor.value,
      current: reading.current,
      resistorVoltage: reading.voltage,
      resistorId: selectedResistor.id,
      circuitType: mode,
      createdAt: new Date().toLocaleTimeString("id-ID"),
    };

    setObservations((old) => [...old, observation]);
    setAiDiscussion("");
    setAiError("");
    setNotice("Data pengamatan berhasil disimpan!");
  }

  function deleteObservations() {
    setObservations([]);
    setAiDiscussion("");
    setAiError("");
    setNotice("Semua data pengamatan berhasil dihapus.");
  }

  async function generateAIDiscussion() {
    if (observations.length < 2) {
      setAiError("Simpan minimal dua data pengamatan terlebih dahulu.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiDiscussion("");

    try {
      const response = await fetch("/api/ai-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "laboratory",
          experimentTitle: "Eksperimen Rangkaian Listrik",
          circuitType:
            mode === "series" ? "Rangkaian Seri" : "Rangkaian Paralel",
          observations: observations.map((item) => ({
            voltage: item.voltage,
            resistance: item.resistance,
            current: item.current,
            resistorVoltage: item.resistorVoltage,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghasilkan pembahasan AI.");
      }

      setAiDiscussion(data.feedback);
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghubungi AI."
      );
    } finally {
      setAiLoading(false);
    }
  }

  const graphObservations = observations;

  const averageCurrent =
    graphObservations.length > 0
      ? graphObservations.reduce((sum, item) => sum + item.current, 0) /
        graphObservations.length
      : 0;

  const averageVoltage =
    graphObservations.length > 0
      ? graphObservations.reduce(
          (sum, item) => sum + item.resistorVoltage,
          0
        ) / graphObservations.length
      : 0;

  return (
    <main className="min-h-screen bg-[#faf8ff] text-[#30264b]">
      <header className="border-b border-[#eee7f8] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <Link
            href="/courses"
            className="text-2xl font-black text-[#8060c8]"
          >
            nexora<span className="text-[#d477a1]">.</span>
          </Link>

          <Link
            href={backHref}
            className="rounded-xl bg-[#eee7ff] px-4 py-2 text-sm font-bold text-[#6745a8]"
          >
            ← Kembali ke Kelas
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl p-5 md:p-8">
        <div className="relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#8060c8] via-[#9b7cdb] to-[#d477a1] p-7 text-white shadow-lg md:p-9">
          <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-48 h-48 w-48 rounded-full bg-white/10" />

          <div className="relative">
            <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-bold tracking-widest">
              NEXORA VIRTUAL LAB
            </span>

            <h1 className="mt-5 text-3xl font-black md:text-4xl">
              Laboratorium Rangkaian Listrik
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/90 md:text-base">
              Susun rangkaian, lakukan pengukuran, kumpulkan data eksperimen,
              dan amati hubungan tegangan serta kuat arus melalui grafik
              otomatis dan pembahasan berbasis AI.
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
              <span className="rounded-xl bg-white/20 px-4 py-2">
                ⚡ Simulasi Interaktif
              </span>
              <span className="rounded-xl bg-white/20 px-4 py-2">
                📊 Grafik Otomatis
              </span>
              <span className="rounded-xl bg-white/20 px-4 py-2">
                🤖 AI Tutor
              </span>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          <button
            onClick={() => loadPreset("series")}
            className={`rounded-xl px-4 py-3 text-sm font-bold ${
              mode === "series"
                ? "bg-[#8060c8] text-white shadow-md"
                : "border border-[#e9e1f5] bg-white text-[#8060c8]"
            }`}
          >
            Contoh Rangkaian Seri
          </button>

          <button
            onClick={() => loadPreset("parallel")}
            className={`rounded-xl px-4 py-3 text-sm font-bold ${
              mode === "parallel"
                ? "bg-[#8060c8] text-white shadow-md"
                : "border border-[#e9e1f5] bg-white text-[#8060c8]"
            }`}
          >
            Contoh Rangkaian Paralel
          </button>

          <button
            onClick={clearWorkspace}
            className="rounded-xl border border-pink-200 bg-white px-4 py-3 text-sm font-bold text-pink-600"
          >
            Kosongkan Area
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-3xl border border-[#eee7f8] bg-white p-4 shadow-sm">
            <h2 className="font-black text-[#30264b]">
              Peralatan Laboratorium
            </h2>

            <p className="mb-4 mt-1 text-xs leading-5 text-[#968ba6]">
              Klik atau tarik alat ke area eksperimen.
            </p>

            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {(Object.keys(PART_INFO) as PartType[]).map((type) => (
                <button
                  key={type}
                  draggable
                  onDragStart={(event) =>
                    event.dataTransfer.setData("text/plain", `new:${type}`)
                  }
                  onClick={() => addPart(type)}
                  className="rounded-2xl border border-[#eee7f8] bg-[#faf8ff] p-3 text-left transition hover:border-[#b49ae9] hover:bg-[#f5f0ff]"
                >
                  <div className="flex h-14 items-center justify-center rounded-xl bg-white">
                    {type === "battery" && (
                      <div className="flex h-7 w-12 items-center justify-center rounded border-2 border-slate-500 bg-slate-200 text-[9px] font-black text-slate-700">
                        DC CELL
                      </div>
                    )}

                    {type === "resistor" && (
                      <div className="flex items-center">
                        <div className="h-[2px] w-3 bg-slate-500" />
                        <div className="flex h-5 w-9 justify-around rounded-full border border-amber-800 bg-amber-300">
                          <div className="h-full w-1 bg-amber-900" />
                          <div className="h-full w-1 bg-red-600" />
                          <div className="h-full w-1 bg-orange-700" />
                        </div>
                        <div className="h-[2px] w-3 bg-slate-500" />
                      </div>
                    )}

                    {type === "switch" && (
                      <div className="h-5 w-10 rounded border-2 border-slate-500 bg-slate-200">
                        <div className="ml-3 mt-1 h-1 w-5 rotate-[-20deg] bg-slate-600" />
                      </div>
                    )}

                    {(type === "ammeter" || type === "voltmeter") && (
                      <div className="flex h-10 w-12 flex-col items-center justify-center rounded-lg border-2 border-slate-500 bg-slate-300">
                        <div className="rounded bg-slate-800 px-2 py-1 text-sm font-black text-green-300">
                          {type === "ammeter" ? "A" : "V"}
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-bold text-[#30264b]">
                    {PART_INFO[type].name}
                  </p>

                  <p className="mt-1 text-[10px] text-[#968ba6]">
                    {PART_INFO[type].description}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-2xl bg-[#f5f0ff] p-3">
              <p className="text-xs font-black text-[#8060c8]">
                CARA MENGHUBUNGKAN
              </p>
              <p className="mt-2 text-xs leading-5 text-[#75698a]">
                Klik terminal bulat pada komponen pertama, lalu klik terminal
                komponen kedua. Kabel akan terpasang otomatis.
              </p>
            </div>

            <div className="mt-3 rounded-2xl bg-[#fff3f8] p-3">
              <p className="text-xs font-black text-[#d477a1]">PETUNJUK</p>
              <p className="mt-2 text-xs leading-5 text-[#75698a]">
                Amperemeter dipasang seri. Voltmeter dipasang paralel terhadap
                komponen yang ingin diukur.
              </p>
            </div>

            <div className="mt-3 rounded-2xl border border-[#eee7f8] p-3">
              <p className="text-[10px] font-black text-[#75698a]">
                KETERANGAN KABEL
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#75698a]">
                <span className="h-1 w-6 rounded bg-red-500" />
                Positif
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#75698a]">
                <span className="h-1 w-6 rounded bg-slate-800" />
                Negatif / penghubung
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="overflow-x-auto rounded-3xl border border-[#eee7f8] bg-white p-3 shadow-sm md:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-black text-[#30264b]">
                  Meja Eksperimen
                </h2>
                <span className="text-xs text-[#968ba6]">
                  {parts.length} komponen · {wires.length} kabel
                </span>
              </div>

              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                className="relative rounded-2xl border-2 border-dashed border-slate-300 bg-[#F8FAFC]"
                style={{
                  width: CANVAS_WIDTH,
                  height: CANVAS_HEIGHT,
                  backgroundImage:
                    "linear-gradient(#E8EDF4 1px, transparent 1px), linear-gradient(90deg, #E8EDF4 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              >
                <svg
                  className="pointer-events-none absolute inset-0"
                  width={CANVAS_WIDTH}
                  height={CANVAS_HEIGHT}
                  viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
                >
                  {wires.map((wire, index) => {
                    const path = getWirePath(wire);

                    const fromId = wire.from.slice(
                      0,
                      wire.from.lastIndexOf("-")
                    );

                    const toId = wire.to.slice(
                      0,
                      wire.to.lastIndexOf("-")
                    );

                    const fromPart = parts.find((p) => p.id === fromId);
                    const toPart = parts.find((p) => p.id === toId);

                    const touchesVoltmeter =
                      fromPart?.type === "voltmeter" ||
                      toPart?.type === "voltmeter";

                    const animateWire =
                      currentCanFlow && !touchesVoltmeter && path.length > 0;

                    return (
                      <g key={`${wire.from}-${wire.to}-${index}`}>
                        <path
                          d={path}
                          fill="none"
                          stroke="#334155"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        <path
                          d={path}
                          fill="none"
                          stroke="#64748B"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {animateWire && (
                          <>
                            <circle r="4" fill="#FBBF24">
                              <animateMotion
                                dur="2s"
                                repeatCount="indefinite"
                                path={path}
                              />
                            </circle>
                            <circle r="4" fill="#FBBF24">
                              <animateMotion
                                dur="2s"
                                begin="-1s"
                                repeatCount="indefinite"
                                path={path}
                              />
                            </circle>
                          </>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {parts.map((part) => {
                  const reading = result.readings[part.id];

                  return (
                    <div
                      key={part.id}
                      draggable
                      onDragStart={(event) =>
                        event.dataTransfer.setData(
                          "text/plain",
                          `move:${part.id}`
                        )
                      }
                      className="absolute h-[84px] w-[150px] cursor-grab active:cursor-grabbing"
                      style={{ left: part.x, top: part.y }}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-[76px] w-[130px] rounded-2xl border border-slate-300 bg-white/90 shadow-md">
                          <ComponentVisual part={part} reading={reading} />
                        </div>
                      </div>

                      <button
                        onClick={() => removePart(part.id)}
                        className="absolute -right-1 -top-1 z-30 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white shadow hover:bg-red-600"
                        title="Hapus komponen"
                      >
                        ×
                      </button>

                      <div className="absolute -left-1 top-[34px] z-20">
                        <button
                          onClick={() =>
                            handleTerminalClick(terminalId(part.id, "L"))
                          }
                          className={`h-4 w-4 rounded-full border-2 border-white shadow ${
                            selectedTerminal === terminalId(part.id, "L")
                              ? "bg-pink-500 ring-4 ring-pink-200"
                              : "bg-red-500"
                          }`}
                          title="Terminal kiri"
                        />
                      </div>

                      <div className="absolute -right-1 top-[34px] z-20">
                        <button
                          onClick={() =>
                            handleTerminalClick(terminalId(part.id, "R"))
                          }
                          className={`h-4 w-4 rounded-full border-2 border-white shadow ${
                            selectedTerminal === terminalId(part.id, "R")
                              ? "bg-pink-500 ring-4 ring-pink-200"
                              : "bg-slate-800"
                          }`}
                          title="Terminal kanan"
                        />
                      </div>

                      <div className="absolute -bottom-4 left-0 right-0 text-center">
                        <span className="rounded bg-white/90 px-2 py-0.5 text-[9px] font-bold text-slate-600 shadow-sm">
                          {PART_INFO[part.type].name}
                        </span>
                      </div>

                      {(part.type === "battery" || part.type === "resistor") && (
                        <div className="absolute -bottom-[43px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm">
                          <input
                            type="number"
                            min={part.type === "battery" ? 1 : 0.1}
                            max={part.type === "battery" ? 24 : 100}
                            step={part.type === "battery" ? 1 : 0.1}
                            value={part.value}
                            onClick={(event) => event.stopPropagation()}
                            onChange={(event) => {
                              const value = Number(event.target.value);

                              if (!Number.isFinite(value)) return;

                              updatePart(part.id, {
                                value: Math.min(
                                  part.type === "battery" ? 24 : 100,
                                  Math.max(
                                    part.type === "battery" ? 1 : 0.1,
                                    value
                                  )
                                ),
                              });
                            }}
                            className="w-12 rounded border border-slate-200 px-1 py-0.5 text-center text-[10px] font-bold text-slate-700"
                          />
                          <span className="text-[9px] text-slate-600">
                            {part.type === "battery" ? "V" : "Ω"}
                          </span>
                        </div>
                      )}

                      {part.type === "switch" && (
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            updatePart(part.id, { closed: !part.closed });
                          }}
                          className={`absolute -bottom-[43px] left-1/2 z-30 -translate-x-1/2 rounded-lg px-2 py-1 text-[9px] font-bold shadow ${
                            part.closed
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {part.closed ? "● Tertutup" : "○ Terbuka"}
                        </button>
                      )}
                    </div>
                  );
                })}

                {parts.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-5xl">⚡</span>
                    <p className="mt-3 font-black text-[#8060c8]">
                      Area eksperimen kosong
                    </p>
                    <p className="mt-1 text-xs text-[#968ba6]">
                      Tambahkan komponen dari panel sebelah kiri.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee7f8] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#968ba6]">
                    STATUS SIMULASI
                  </p>
                  <p
                    className={`mt-1 text-sm font-bold ${
                      result.error ? "text-red-500" : "text-green-600"
                    }`}
                  >
                    {result.error || "✓ Rangkaian dapat dihitung"}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedTerminal(null);
                    setNotice("Simulasi diperbarui.");
                  }}
                  className="rounded-xl bg-[#8060c8] px-5 py-3 text-sm font-bold text-white hover:bg-[#6745B2]"
                >
                  Perbarui Pengukuran
                </button>
              </div>

              <p className="mt-3 text-xs text-[#968ba6]">{notice}</p>

              <p className="mt-2 text-xs text-[#8060c8]">
                {currentCanFlow
                  ? "● Aliran muatan sedang divisualisasikan"
                  : "○ Aliran muatan tidak aktif"}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
                <h2 className="font-black text-[#30264b]">Hasil Alat Ukur</h2>
                <p className="mt-1 text-xs text-[#968ba6]">
                  Pembacaan alat ukur pada rangkaian.
                </p>

                <div className="mt-4 space-y-3">
                  {meters.length === 0 && (
                    <p className="rounded-xl bg-[#faf8ff] p-3 text-xs text-[#75698a]">
                      Belum ada alat ukur. Tambahkan amperemeter atau voltmeter.
                    </p>
                  )}

                  {meters.map((meter) => {
                    const reading = result.readings[meter.id];

                    return (
                      <div
                        key={meter.id}
                        className="flex items-center justify-between rounded-xl bg-[#faf8ff] p-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#30264b]">
                            {PART_INFO[meter.type].name}
                          </p>
                          <p className="text-xs text-[#968ba6]">
                            {meter.type === "ammeter"
                              ? "Pengukuran kuat arus"
                              : "Pengukuran beda potensial"}
                          </p>
                        </div>

                        <p className="text-lg font-black text-[#8060c8]">
                          {meter.type === "ammeter"
                            ? reading?.current == null
                              ? "-- A"
                              : `${reading.current.toFixed(3)} A`
                            : reading?.voltage == null
                              ? "-- V"
                              : `${reading.voltage.toFixed(3)} V`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
                <h2 className="font-black text-[#30264b]">
                  Pengamatan Komponen
                </h2>
                <p className="mt-1 text-xs text-[#968ba6]">
                  Besaran listrik pada resistor yang terhubung.
                </p>

                <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                  {resistors.length === 0 && (
                    <p className="rounded-xl bg-[#faf8ff] p-3 text-xs text-[#75698a]">
                      Belum ada resistor pada area eksperimen.
                    </p>
                  )}

                  {resistors.map((part) => {
                    const reading = result.readings[part.id];

                    return (
                      <button
                        key={part.id}
                        onClick={() => setSelectedResistorId(part.id)}
                        className={`w-full rounded-xl border p-3 text-left ${
                          selectedResistor?.id === part.id
                            ? "border-[#b49ae9] bg-[#f5f0ff]"
                            : "border-transparent bg-[#faf8ff]"
                        }`}
                      >
                        <p className="text-sm font-bold text-[#30264b]">
                          Resistor {part.value} Ω
                        </p>

                        <div className="mt-2 flex justify-between text-xs text-[#75698a]">
                          <span>Arus</span>
                          <b>
                            {reading?.current == null
                              ? "--"
                              : `${reading.current.toFixed(3)} A`}
                          </b>
                        </div>

                        <div className="mt-1 flex justify-between text-xs text-[#75698a]">
                          <span>Tegangan</span>
                          <b>
                            {reading?.voltage == null
                              ? "--"
                              : `${reading.voltage.toFixed(3)} V`}
                          </b>
                        </div>

                        <p className="mt-2 text-[10px] font-bold text-[#8060c8]">
                          {selectedResistor?.id === part.id
                            ? "✓ Dipilih untuk pengamatan"
                            : "Pilih resistor ini"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* TABEL PENGAMATAN */}

            <section className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-[#8060c8]">
                    HASIL EKSPERIMEN
                  </p>
                  <h2 className="mt-1 text-xl font-black text-[#30264b]">
                    Tabel Pengamatan
                  </h2>
                  <p className="mt-1 text-sm text-[#968ba6]">
                    Simpan hasil setiap kali melakukan perubahan pengukuran.
                  </p>
                </div>

                <button
                  onClick={saveObservation}
                  disabled={
                    !!result.error ||
                    !selectedResistor ||
                    !battery ||
                    !currentCanFlow
                  }
                  className="rounded-xl bg-gradient-to-r from-[#8060c8] to-[#b49ae9] px-5 py-3 text-sm font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                >
                  + Simpan Pengamatan
                </button>
              </div>

              <div className="mt-5 rounded-2xl bg-[#f8f5ff] p-4">
                <p className="text-xs font-bold text-[#8060c8]">
                  KOMPONEN YANG DIAMATI
                </p>

                <p className="mt-2 font-bold text-[#30264b]">
                  {selectedResistor
                    ? `Resistor ${selectedResistor.value} Ω`
                    : "Belum ada resistor"}
                </p>

                <p className="mt-1 text-xs text-[#968ba6]">
                  Pilih resistor melalui panel Pengamatan Komponen.
                </p>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="bg-[#f8f5ff] text-[#8060c8]">
                      <th className="rounded-l-xl p-3">No.</th>
                      <th className="p-3">Tegangan sumber (V)</th>
                      <th className="p-3">Hambatan (Ω)</th>
                      <th className="p-3">Arus (A)</th>
                      <th className="p-3">Tegangan resistor (V)</th>
                      <th className="rounded-r-xl p-3">Rangkaian</th>
                    </tr>
                  </thead>

                  <tbody>
                    {observations.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-7 text-center text-[#968ba6]"
                        >
                          Belum ada data pengamatan. Jalankan simulasi dan
                          simpan hasilnya.
                        </td>
                      </tr>
                    ) : (
                      observations.map((item, index) => (
                        <tr
                          key={item.id}
                          className="border-b border-[#f0ebf7] text-[#514565]"
                        >
                          <td className="p-3">{index + 1}</td>
                          <td className="p-3">{item.voltage.toFixed(2)}</td>
                          <td className="p-3">{item.resistance.toFixed(2)}</td>
                          <td className="p-3">{item.current.toFixed(3)}</td>
                          <td className="p-3">
                            {item.resistorVoltage.toFixed(3)}
                          </td>
                          <td className="p-3 capitalize">
                            {item.circuitType}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#968ba6]">
                  Total data: {observations.length} pengamatan
                </p>

                <button
                  onClick={deleteObservations}
                  disabled={observations.length === 0 || aiLoading}
                  className="rounded-xl border border-pink-200 px-4 py-2 text-xs font-bold text-pink-600 disabled:opacity-40"
                >
                  Hapus Semua Data
                </button>
              </div>
            </section>

            {/* GRAFIK OTOMATIS */}

            <section className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm md:p-6">
              <p className="text-xs font-bold tracking-widest text-[#d477a1]">
                VISUALISASI DATA
              </p>

              <h2 className="mt-1 text-xl font-black text-[#30264b]">
                Grafik Hubungan Tegangan dan Arus
              </h2>

              <p className="mt-1 text-sm text-[#968ba6]">
                Grafik tegangan pada resistor terhadap kuat arus berdasarkan
                data pengamatan.
              </p>

              {observations.length < 2 ? (
                <div className="mt-5 rounded-2xl bg-[#fff5f9] p-8 text-center">
                  <div className="text-4xl">📈</div>
                  <p className="mt-3 font-bold text-[#d477a1]">
                    Grafik belum tersedia
                  </p>
                  <p className="mt-1 text-sm text-[#968ba6]">
                    Simpan minimal dua pengamatan untuk menampilkan grafik.
                  </p>
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  {(() => {
                    const width = 700;
                    const height = 340;
                    const left = 65;
                    const right = 25;
                    const top = 25;
                    const bottom = 55;

                    const plotWidth = width - left - right;
                    const plotHeight = height - top - bottom;

                    const maxCurrent =
                      Math.max(
                        ...observations.map((item) => item.current),
                        0.01
                      ) * 1.15;

                    const maxVoltage =
                      Math.max(
                        ...observations.map((item) => item.resistorVoltage),
                        0.01
                      ) * 1.15;

                    const x = (value: number) =>
                      left + (value / maxCurrent) * plotWidth;

                    const y = (value: number) =>
                      top + plotHeight - (value / maxVoltage) * plotHeight;

                    const sorted = [...observations].sort(
                      (a, b) => a.current - b.current
                    );

                    const points = sorted
                      .map(
                        (item) =>
                          `${x(item.current)},${y(item.resistorVoltage)}`
                      )
                      .join(" ");

                    return (
                      <svg
                        viewBox={`0 0 ${width} ${height}`}
                        className="w-full min-w-[550px]"
                        role="img"
                        aria-label="Grafik tegangan resistor terhadap kuat arus"
                      >
                        {[0, 1, 2, 3, 4].map((step) => {
                          const gridY = top + (plotHeight / 4) * step;
                          const value = maxVoltage * (1 - step / 4);

                          return (
                            <g key={step}>
                              <line
                                x1={left}
                                y1={gridY}
                                x2={width - right}
                                y2={gridY}
                                stroke="#eee7f8"
                                strokeDasharray="4 4"
                              />
                              <text
                                x={left - 10}
                                y={gridY + 4}
                                textAnchor="end"
                                fontSize="11"
                                fill="#968ba6"
                              >
                                {value.toFixed(2)}
                              </text>
                            </g>
                          );
                        })}

                        <line
                          x1={left}
                          y1={top}
                          x2={left}
                          y2={top + plotHeight}
                          stroke="#8060c8"
                          strokeWidth="2"
                        />

                        <line
                          x1={left}
                          y1={top + plotHeight}
                          x2={width - right}
                          y2={top + plotHeight}
                          stroke="#8060c8"
                          strokeWidth="2"
                        />

                        <polyline
                          points={points}
                          fill="none"
                          stroke="#d477a1"
                          strokeWidth="3"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />

                        {sorted.map((item, index) => (
                          <g key={item.id}>
                            <circle
                              cx={x(item.current)}
                              cy={y(item.resistorVoltage)}
                              r="6"
                              fill="#8060c8"
                              stroke="white"
                              strokeWidth="2"
                            />

                            <text
                              x={x(item.current)}
                              y={y(item.resistorVoltage) - 12}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="bold"
                              fill="#8060c8"
                            >
                              {index + 1}
                            </text>
                          </g>
                        ))}

                        {[0, 1, 2, 3, 4].map((step) => {
                          const value = maxCurrent * (step / 4);
                          const gridX = left + (plotWidth / 4) * step;

                          return (
                            <text
                              key={step}
                              x={gridX}
                              y={top + plotHeight + 20}
                              textAnchor="middle"
                              fontSize="11"
                              fill="#968ba6"
                            >
                              {value.toFixed(2)}
                            </text>
                          );
                        })}

                        <text
                          x={left + plotWidth / 2}
                          y={height - 8}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="bold"
                          fill="#514565"
                        >
                          Kuat Arus (A)
                        </text>

                        <text
                          transform={`translate(16 ${
                            top + plotHeight / 2
                          }) rotate(-90)`}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="bold"
                          fill="#514565"
                        >
                          Tegangan Resistor (V)
                        </text>
                      </svg>
                    );
                  })()}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#968ba6]">
                <span>● Sumbu X: Kuat arus (A)</span>
                <span>● Sumbu Y: Tegangan resistor (V)</span>
              </div>
            </section>

            {/* RINGKASAN PENGAMATAN */}

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#eee7f8] bg-gradient-to-br from-[#f5f0ff] to-white p-5">
                <p className="text-xs font-bold text-[#8060c8]">
                  RATA-RATA KUAT ARUS
                </p>
                <p className="mt-3 text-3xl font-black text-[#8060c8]">
                  {observations.length > 0
                    ? `${averageCurrent.toFixed(3)} A`
                    : "--"}
                </p>
                <p className="mt-1 text-xs text-[#968ba6]">
                  Berdasarkan seluruh pengamatan tersimpan.
                </p>
              </div>

              <div className="rounded-3xl border border-[#eee7f8] bg-gradient-to-br from-[#fff3f8] to-white p-5">
                <p className="text-xs font-bold text-[#d477a1]">
                  RATA-RATA TEGANGAN RESISTOR
                </p>
                <p className="mt-3 text-3xl font-black text-[#d477a1]">
                  {observations.length > 0
                    ? `${averageVoltage.toFixed(3)} V`
                    : "--"}
                </p>
                <p className="mt-1 text-xs text-[#968ba6]">
                  Berdasarkan seluruh pengamatan tersimpan.
                </p>
              </div>
            </section>

            {/* AI DISCUSSION */}

            <section className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8060c8] to-[#d477a1] text-2xl">
                  🤖
                </div>

                <div>
                  <p className="text-xs font-bold tracking-widest text-[#8060c8]">
                    NEXORA AI TUTOR
                  </p>
                  <h2 className="text-xl font-black text-[#30264b]">
                    Pembahasan Eksperimen
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#968ba6]">
                AI akan menginterpretasikan hasil pengamatan, menjelaskan
                hubungan tegangan dan arus, menghubungkannya dengan Hukum Ohm,
                serta menyusun kesimpulan berdasarkan data eksperimen.
              </p>

              <button
                onClick={generateAIDiscussion}
                disabled={aiLoading || observations.length < 2}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8060c8] to-[#d477a1] px-5 py-3 font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              >
                {aiLoading
                  ? "AI sedang menganalisis data..."
                  : "✨ Buat Pembahasan dan Kesimpulan AI"}
              </button>

              {observations.length < 2 && (
                <p className="mt-2 text-xs text-[#968ba6]">
                  Simpan minimal dua pengamatan untuk mengaktifkan analisis AI.
                </p>
              )}

              {aiError && (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                  {aiError}
                </div>
              )}

              {aiDiscussion && (
                <div className="mt-5 rounded-2xl border border-[#e9e1f5] bg-[#faf8ff] p-5">
                  <h3 className="mb-3 font-black text-[#8060c8]">
                    Hasil Analisis AI
                  </h3>

                  <div className="whitespace-pre-wrap text-sm leading-7 text-[#514565]">
                    {aiDiscussion}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-gradient-to-br from-[#8060c8] to-[#b49ae9] p-6 text-white shadow-md">
          <p className="text-xs font-bold tracking-widest text-purple-100">
            PANDUAN PRAKTIKUM
          </p>

          <h2 className="mt-2 text-xl font-black">
            Tantangan Eksperimen
          </h2>

          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-purple-50">
            <li>Buat rangkaian seri yang terdiri atas baterai dan dua resistor.</li>
            <li>Pasang amperemeter secara seri dengan resistor.</li>
            <li>Pasang voltmeter secara paralel pada salah satu resistor.</li>
            <li>Ubah tegangan baterai dan amati perubahan hasil pengukuran.</li>
            <li>Simpan setiap hasil pengamatan ke dalam tabel.</li>
            <li>Amati grafik hubungan tegangan dan kuat arus.</li>
            <li>Gunakan AI untuk memperoleh pembahasan dan kesimpulan eksperimen.</li>
            <li>Ulangi percobaan menggunakan rangkaian paralel.</li>
          </ol>
        </div>
      </section>
    </main>
  );
}
