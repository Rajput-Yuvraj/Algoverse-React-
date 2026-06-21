import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

const META = {
  stack: {
    title: "Stack",
    description: "A stack follows LIFO order: the last inserted item is removed first.",
    insertLabel: "Push",
    removeLabel: "Pop",
    peekLabel: "Top",
    emptyMessage: "Stack is empty.",
    helper: "Insert with Push, inspect with Top, and remove with Pop.",
  },
  queue: {
    title: "Queue",
    description: "A queue follows FIFO order: the first inserted item is removed first.",
    insertLabel: "Enqueue",
    removeLabel: "Dequeue",
    peekLabel: "Front",
    emptyMessage: "Queue is empty.",
    helper: "Insert with Enqueue, inspect with Front, and remove with Dequeue.",
  },
};

function randomValue() {
  return String(Math.floor(Math.random() * 90) + 10);
}

export function StackQueuePage({ mode }) {
  const meta = META[mode];
  const [items, setItems] = useState([12, 25, 39]);
  const [nextValue, setNextValue] = useState(randomValue());
  const [message, setMessage] = useState(meta.helper);

  const parsedValue = useMemo(() => Number(nextValue), [nextValue]);

  const insert = () => {
    if (Number.isNaN(parsedValue)) {
      setMessage("Enter a valid number before insertion.");
      return;
    }

    setItems((prev) => {
      const updated = [...prev, parsedValue];
      const targetLabel = mode === "stack" ? "top" : "rear";
      setMessage(`${parsedValue} inserted at the ${targetLabel}.`);
      return updated;
    });
    setNextValue(randomValue());
  };

  const remove = () => {
    setItems((prev) => {
      if (!prev.length) {
        setMessage(meta.emptyMessage);
        return prev;
      }

      const updated = [...prev];
      const removed = mode === "stack" ? updated.pop() : updated.shift();
      setMessage(`${removed} removed using ${meta.removeLabel}.`);
      return updated;
    });
  };

  const inspect = () => {
    if (!items.length) {
      setMessage(meta.emptyMessage);
      return;
    }

    const value = mode === "stack" ? items[items.length - 1] : items[0];
    setMessage(`${meta.peekLabel} element is ${value}.`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{meta.title} Visualizer</CardTitle>
          <CardDescription>{meta.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[220px_auto_auto_auto]">
            <Input value={nextValue} onChange={(e) => setNextValue(e.target.value)} type="number" placeholder="Enter value" />
            <Button onClick={insert}>{meta.insertLabel}</Button>
            <Button variant="secondary" onClick={inspect}>
              {meta.peekLabel}
            </Button>
            <Button variant="secondary" onClick={remove}>
              {meta.removeLabel}
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <div
                className={`mx-auto flex min-h-32 items-center gap-2 overflow-x-auto rounded-full border-4 px-4 py-4 shadow-inner ${
                  mode === "stack"
                    ? "border-sky-500/70 bg-gradient-to-r from-sky-100/70 to-cyan-50/70 dark:from-sky-950/30 dark:to-cyan-950/30"
                    : "border-emerald-500/70 bg-gradient-to-r from-emerald-100/70 to-teal-50/70 dark:from-emerald-950/30 dark:to-teal-950/30"
                }`}
              >
                {items.map((item, index) => {
                  const isTop = mode === "stack" && index === items.length - 1;
                  const isFront = mode === "queue" && index === 0;
                  const isRear = mode === "queue" && index === items.length - 1;

                  return (
                    <div
                      key={`${item}-${index}`}
                      className={`flex-none whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                        isTop || isFront
                          ? "bg-amber-400 text-slate-900"
                          : isRear
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-700 text-white dark:bg-slate-600"
                      }`}
                    >
                      {item} {isTop ? "(top)" : isFront ? "(front)" : isRear ? "(rear)" : ""}
                    </div>
                  );
                })}
                {!items.length && <p className="text-sm text-slate-500">Empty tube</p>}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Operation Guide</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>Insertion: {meta.insertLabel}</p>
                <p>Inspect: {meta.peekLabel}</p>
                <p>Removal: {meta.removeLabel}</p>
                <p>Elements: {items.length}</p>
              </div>
              <p className="mt-3 rounded-md bg-slate-50 px-2 py-2 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">{message}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-center text-3xl">{meta.title} Concept</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-base text-slate-700 dark:text-slate-300">
          <p>{meta.description}</p>
          <p>{meta.helper}</p>
        </CardContent>
      </Card>
    </div>
  );
}
