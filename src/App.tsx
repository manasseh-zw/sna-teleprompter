import { parseCsv } from "@/lib/csv";
import { useEffect, useEffectEvent, useState } from "react";
import "./index.css";

type Prompt = {
  id: number;
  filename: string;
  category: string;
  targetSeconds: number;
  text: string;
};

const PROMPTS_URL = "/data/shona-prompts.csv";

function parsePromptPack(text: string): Prompt[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) {
    throw new Error("Prompt pack is empty.");
  }

  const headerMap = new Map(header.map((name, index) => [name, index]));
  const requiredColumns = [
    "id",
    "filename",
    "category",
    "target_seconds",
    "text",
  ] as const;

  for (const column of requiredColumns) {
    if (!headerMap.has(column)) {
      throw new Error(`Prompt pack is missing the "${column}" column.`);
    }
  }

  return rows.map((row, rowIndex) => {
    const id = Number(row[headerMap.get("id")!]);
    const targetSeconds = Number(row[headerMap.get("target_seconds")!]);
    const filename = row[headerMap.get("filename")!] ?? "";
    const category = row[headerMap.get("category")!] ?? "";
    const promptText = row[headerMap.get("text")!] ?? "";

    if (
      !Number.isFinite(id) ||
      !Number.isFinite(targetSeconds) ||
      !filename ||
      !promptText
    ) {
      throw new Error(`Prompt row ${rowIndex + 2} is invalid.`);
    }

    return {
      id,
      filename,
      category,
      targetSeconds,
      text: promptText,
    };
  });
}

export function App() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadPrompts() {
      try {
        const response = await fetch(PROMPTS_URL);
        if (!response.ok) {
          throw new Error(`Failed to load prompts: ${response.status}`);
        }

        const promptPack = parsePromptPack(await response.text());
        if (!isActive) {
          return;
        }

        setPrompts(promptPack);
        setIndex(0);
        setError(null);
      } catch (loadError) {
        if (!isActive) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load prompt pack.",
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadPrompts();

    return () => {
      isActive = false;
    };
  }, []);

  const goToNextPrompt = useEffectEvent(() => {
    setIndex((currentIndex) => Math.min(currentIndex + 1, prompts.length - 1));
  });

  const goToPreviousPrompt = useEffectEvent(() => {
    setIndex((currentIndex) => Math.max(currentIndex - 1, 0));
  });

  useEffect(() => {
    if (prompts.length === 0) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.code === "Space" || event.key === "e" || event.key === "E") {
        event.preventDefault();
        goToNextPrompt();
      }

      if (event.key === "ArrowLeft" || event.key === "w" || event.key === "W") {
        event.preventDefault();
        goToPreviousPrompt();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goToNextPrompt, goToPreviousPrompt, prompts.length]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-6 text-black">
        <p className="text-2xl font-normal sm:text-3xl">Loading prompts...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-6 text-black">
        <p className="max-w-3xl text-center text-2xl font-normal leading-relaxed sm:text-3xl">
          {error}
        </p>
      </main>
    );
  }

  const currentPrompt = prompts[index];
  if (!currentPrompt) {
    return null;
  }

  const totalPrompts = prompts.length;
  const currentNumber = index + 1;
  const doneCount = index;
  const remainingCount = totalPrompts - currentNumber;

  return (
    <main className="relative flex min-h-screen flex-col bg-white text-black">
      <header className="flex items-start justify-between px-6 py-6 sm:px-10 sm:py-8">
        <div className="text-xl font-normal tracking-tight sm:text-3xl">
          {String(currentNumber).padStart(3, "0")} /{" "}
          {String(totalPrompts).padStart(3, "0")}
        </div>

        <div className="flex items-center gap-3 text-base font-normal tracking-tight sm:text-2xl">
          <span className="rounded-full border border-black px-4 py-1.5">
            done {doneCount}
          </span>
          <span className="rounded-full border border-black px-4 py-1.5">
            remaining {remainingCount}
          </span>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center px-8 pb-16 pt-6 sm:px-12 sm:pb-20">
        <div className="flex w-full max-w-5xl flex-col items-start">
          <p className="w-full text-left text-[clamp(2.2rem,4.4vw,3rem)]  leading-[1.15] tracking-tight text-pretty">
            {currentPrompt.text}
          </p>

          <div className="mt-20 rounded-[1.75rem] border-2 border-black px-8 py-3 text-xl font-normal tracking-tight sm:px-12 sm:text-3xl">
            {currentPrompt.filename}
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
