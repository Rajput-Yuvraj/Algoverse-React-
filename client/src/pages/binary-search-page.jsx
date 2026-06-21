import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getDelayFromSpeed = (value) => Math.max(70, (32 - value) * 12);

function parseInput(text) {
  return text
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((value) => !Number.isNaN(value));
}

function randomArray(size = 16, max = 90) {
  const values = [];
  while (values.length < size) {
    const next = Math.floor(Math.random() * max) + 1;
    if (!values.includes(next)) values.push(next);
  }
  return values.sort((a, b) => a - b);
}

export function BinarySearchPage() {
  const [inputText, setInputText] = useState("3,7,9,14,18,21,26,31,35");
  const [target, setTarget] = useState("21");
  const [speed, setSpeed] = useState(12);
  const [values, setValues] = useState(parseInput("3,7,9,14,18,21,26,31,35"));
  const [state, setState] = useState({ low: 0, high: 0, mid: 0, found: -1, done: false });
  const [message, setMessage] = useState("Enter your numbers and target to start binary search.");
  const [running, setRunning] = useState(false);
  const speedRef = useRef(speed);
  const tubeScrollRef = useRef(null);
  const midValueRef = useRef(null);
  const normalized = useMemo(() => [...values].sort((a, b) => a - b), [values]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!tubeScrollRef.current || !midValueRef.current) return;

    const container = tubeScrollRef.current;
    const item = midValueRef.current;
    const centeredLeft = item.offsetLeft - container.clientWidth / 2 + item.clientWidth / 2;

    container.scrollTo({
      left: Math.max(0, centeredLeft),
      behavior: running ? "smooth" : "auto",
    });
  }, [state.mid, normalized.length, running]);

  const parsedInput = useMemo(() => parseInput(inputText), [inputText]);
  const inputPartsCount = useMemo(
    () => inputText.split(",").map((part) => part.trim()).filter(Boolean).length,
    [inputText],
  );
  const invalidCount = Math.max(0, inputPartsCount - parsedInput.length);

  const fillRandom = () => {
    const arr = randomArray();
    setInputText(arr.join(","));
    setValues(arr);
    setTarget(String(arr[Math.floor(Math.random() * arr.length)]));
    setMessage("Random sorted input generated.");
    setState({ low: 0, high: arr.length - 1, mid: 0, found: -1, done: false });
  };

  const run = async () => {
    const parsed = parseInput(inputText);
    const t = Number(target);
    if (!parsed.length || Number.isNaN(t)) {
      setMessage("Enter valid numeric input and target.");
      return;
    }

    const sorted = [...new Set(parsed)].sort((a, b) => a - b);
    setValues(sorted);
    setRunning(true);
    setMessage("Searching...");

    let low = 0;
    let high = sorted.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      setState({ low, high, mid, found: -1, done: false });
      await sleep(getDelayFromSpeed(speedRef.current));

      if (sorted[mid] === t) {
        setState({ low, high, mid, found: mid, done: true });
        setMessage(`Element found at index ${mid}.`);
        setRunning(false);
        return;
      }
      if (sorted[mid] < t) low = mid + 1;
      else high = mid - 1;
    }

    setState((prev) => ({ ...prev, done: true }));
    setMessage("Element not present in array.");
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Binary Search Visualizer</CardTitle>
          <CardDescription>
            Binary Search is an efficient searching algorithm that divides a sorted array into halves to locate a target element.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_auto_auto]">
            <Input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Comma separated numbers" />
            <Input value={target} onChange={(e) => setTarget(e.target.value)} type="number" placeholder="Target" />
            <Button variant="secondary" onClick={fillRandom} disabled={running}>Random</Button>
            <Button onClick={run} disabled={running}>{running ? "Searching..." : "Search"}</Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40">
            <Label htmlFor="speed" className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Speed
            </Label>
            <input
              id="speed"
              type="range"
              min="1"
              max="30"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="h-2 w-40 cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-800 md:w-56"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="relative overflow-hidden rounded-full border-4 border-violet-500/60 dark:border-violet-400/50">
                  <div
                    ref={tubeScrollRef}
                    className="relative flex min-h-24 items-center gap-2 overflow-x-auto bg-linear-to-r from-violet-100/70 to-fuchsia-50/70 px-4 py-3 shadow-inner dark:from-violet-950/30 dark:to-fuchsia-950/30"
                  >
                    {normalized.map((value, index) => {
                      const inRange = index >= state.low && index <= state.high;
                      const isMid = index === state.mid && !state.done;
                      const isFound = index === state.found;
                      return (
                        <div
                          key={`${value}-${index}`}
                          ref={index === state.mid ? midValueRef : null}
                          className={`flex-none whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                            isFound
                              ? "bg-emerald-600 text-white"
                              : isMid
                              ? "bg-amber-400 text-slate-900"
                              : inRange
                              ? "bg-slate-700 text-white"
                              : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {value}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-200">{message}</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Input Information</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>Values: {parsedInput.length}</p>
                <p>Invalid Entries: {invalidCount}</p>
                <p>Target: {target || "-"}</p>
                <p>Low / Mid / High: {state.low} / {state.mid} / {state.high}</p>
                <p>Status: {running ? "Searching" : "Idle"}</p>
                <p>Current Speed: {speedRef.current}/30</p>
              </div>
              <p className="mt-3 line-clamp-4 rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {inputText || "No input provided."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-center text-3xl">Binary Search Algorithm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="text-2xl font-semibold">Introduction</h3>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300">
              Binary Search is an efficient searching algorithm that divides a sorted array into halves to locate a target element.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold">Time And Space Complexity</h3>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-base text-slate-700 dark:text-slate-300">
            <li>Best: O(1)</li>
            <li>Average: O(log n)</li>
            <li>Worst: O(log n)</li>
            <li>Space: O(1)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
