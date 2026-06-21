import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";

function parseInput(text) {
  return text
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((value) => !Number.isNaN(value));
}

function randomArray(size = 13, max = 80) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * max) + 5);
}

export function SlidingWindowPage() {
  const [inputText, setInputText] = useState("6,3,8,2,9,4,7,1,5");
  const [windowSize, setWindowSize] = useState(3);
  const [start, setStart] = useState(0);
  const [array, setArray] = useState(parseInput("6,3,8,2,9,4,7,1,5"));

  const safeWindow = Math.max(1, Number(windowSize) || 1);
  const activeSum = useMemo(() => {
    return array.slice(start, start + safeWindow).reduce((sum, value) => sum + value, 0);
  }, [array, start, safeWindow]);

  const fillRandom = () => {
    const rand = randomArray();
    setInputText(rand.join(","));
    setArray(rand);
    setStart(0);
  };

  const begin = () => {
    const parsed = parseInput(inputText);
    if (!parsed.length) return;
    setArray(parsed);
    setStart(0);
  };

  const nextStep = () => {
    setStart((current) => {
      if (current + safeWindow >= array.length) return current;
      return current + 1;
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sliding Window Visualizer</CardTitle>
          <CardDescription>
            The Sliding Window technique involves moving a fixed-size window across a sequence to find a desired result efficiently.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_160px_auto_auto_auto]">
            <Input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Comma separated numbers" />
            <Input type="number" min={1} value={windowSize} onChange={(e) => setWindowSize(Number(e.target.value))} placeholder="Window size" />
            <Button variant="secondary" onClick={fillRandom}>Random</Button>
            <Button onClick={begin}>Start</Button>
            <Button variant="outline" onClick={nextStep}>Next</Button>
          </div>

          <div className="flex min-h-24 flex-wrap gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            {array.map((value, index) => {
              const inside = index >= start && index < start + safeWindow;
              return (
                <div
                  key={`${value}-${index}`}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition ${inside ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"}`}
                >
                  {value}
                </div>
              );
            })}
          </div>

          <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">
            Current window: [{start}, {Math.min(array.length - 1, start + safeWindow - 1)}], sum = {activeSum}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-center text-3xl">Sliding Window Algorithm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="text-2xl font-semibold">Introduction</h3>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300">
              The Sliding Window technique involves moving a fixed-size window across a sequence to find a desired result efficiently.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold">Time And Space Complexity</h3>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-base text-slate-700 dark:text-slate-300">
            <li>Best: O(n)</li>
            <li>Average: O(n)</li>
            <li>Worst: O(n)</li>
            <li>Space: O(1)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
