
import { NextResponse } from "next/server";

type QuizRequest = {
  type?: "quiz";
  quizTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  details: unknown[];
};

type LaboratoryRequest = {
  type: "laboratory";
  experimentTitle: string;
  circuitType: string;
  observations: {
    voltage: number;
    resistance: number;
    current: number;
    resistorVoltage: number;
  }[];
};

function isValidNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY belum tersedia di server." },
        { status: 500 }
      );
    }

    const body = await request.json();
    let prompt = "";

    // AI FEEDBACK KUIS
    if (!body.type || body.type === "quiz") {
      const {
        quizTitle,
        score,
        correctCount,
        totalQuestions,
        details,
      } = body as QuizRequest;

      if (
        typeof quizTitle !== "string" ||
        !isValidNumber(score) ||
        !isValidNumber(correctCount) ||
        !isValidNumber(totalQuestions) ||
        !Array.isArray(details)
      ) {
        return NextResponse.json(
          { error: "Data hasil kuis tidak lengkap." },
          { status: 400 }
        );
      }

      prompt = `
Kamu adalah AI tutor fisika untuk siswa SMA di NEXORA.

Buat feedback pembelajaran berdasarkan hasil kuis berikut.

Judul kuis: ${quizTitle}
Nilai: ${score}
Jawaban benar: ${correctCount}
Jumlah soal: ${totalQuestions}

Rincian jawaban:
${JSON.stringify(details)}

Berikan feedback dalam bahasa Indonesia dengan bagian:
1. Ringkasan hasil belajar.
2. Konsep yang sudah dikuasai.
3. Konsep yang perlu dipelajari kembali.
4. Penjelasan kesalahan jawaban.
5. Rekomendasi belajar selanjutnya.

Berikan penjelasan fisika yang akurat, spesifik, dan mudah dipahami siswa SMA.
Jangan mengarang informasi yang tidak tersedia dalam hasil kuis.
`;
    }

    // AI PEMBAHASAN LABORATORIUM
    else if (body.type === "laboratory") {
      const {
        experimentTitle,
        circuitType,
        observations,
      } = body as LaboratoryRequest;

      if (
        typeof experimentTitle !== "string" ||
        typeof circuitType !== "string" ||
        !Array.isArray(observations) ||
        observations.length < 2 ||
        observations.length > 100 ||
        !observations.every(
          (item) =>
            isValidNumber(item.voltage) &&
            isValidNumber(item.resistance) &&
            isValidNumber(item.current) &&
            isValidNumber(item.resistorVoltage)
        )
      ) {
        return NextResponse.json(
          {
            error:
              "Data eksperimen tidak lengkap. Simpan minimal dua pengamatan yang valid.",
          },
          { status: 400 }
        );
      }

      prompt = `
Kamu adalah AI tutor dan pembimbing praktikum fisika SMA di NEXORA.

Judul eksperimen: ${experimentTitle}
Jenis rangkaian: ${circuitType}

DATA PENGAMATAN:
${JSON.stringify(observations, null, 2)}

Buat pembahasan dengan bagian:

1. Ringkasan hasil eksperimen.
2. Analisis pola perubahan arus, tegangan, dan hambatan.
3. Hubungan dengan Hukum Ohm (V = I × R).
4. Pembahasan karakteristik rangkaian berdasarkan data.
5. Kemungkinan penyimpangan hasil.
6. Kesimpulan berdasarkan data.

Gunakan bahasa Indonesia yang mudah dipahami siswa SMA.
Gunakan angka pengamatan yang tersedia.
Jangan mengarang hasil pengukuran atau membuat data tambahan.
Bedakan tegangan sumber dan tegangan resistor.
Jika data tidak cukup, jelaskan keterbatasannya.
`;
    } else {
      return NextResponse.json(
        { error: "Jenis permintaan AI tidak dikenali." },
        { status: 400 }
      );
    }

    // OPENAI RESPONSES API
    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-6-luna",
          input: prompt,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("OpenAI API error:", result);

      return NextResponse.json(
        {
          error:
            result.error?.message ||
            "AI gagal menghasilkan pembahasan.",
        },
        { status: response.status }
      );
    }

    const feedback =
      result.output
        ?.flatMap((item: any) => item.content || [])
        ?.filter((item: any) => item.type === "output_text")
        ?.map((item: any) => item.text)
        ?.join("\n") || "";

    if (!feedback.trim()) {
      return NextResponse.json(
        { error: "AI tidak menghasilkan respons." },
        { status: 500 }
      );
    }

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("NEXORA AI error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat AI Feedback." },
      { status: 500 }
    );
  }
}
