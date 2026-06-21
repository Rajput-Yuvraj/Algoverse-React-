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

function randomArray(size = 18, max = 90) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * max) + 1);
}

export function LinearSearchPage() {
  const [inputText, setInputText] = useState("8,22,5,31,14,9,44,12,27");
  const [target, setTarget] = useState("14");
  const [speed, setSpeed] = useState(12);
  const [values, setValues] = useState(parseInput("8,22,5,31,14,9,44,12,27"));
  const [state, setState] = useState({ current: -1, found: -1, checked: [], done: false });
  const [message, setMessage] = useState("Enter values and a target to start linear search.");
  const [running, setRunning] = useState(false);
  const speedRef = useRef(speed);
  const tubeScrollRef = useRef(null);
  const currentRef = useRef(null);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!tubeScrollRef.current || !currentRef.current) return;

    const container = tubeScrollRef.current;
    const item = currentRef.current;
    const centeredLeft = item.offsetLeft - container.clientWidth / 2 + item.clientWidth / 2;

    container.scrollTo({
      left: Math.max(0, centeredLeft),
      behavior: running ? "smooth" : "auto",
    });
  }, [state.current, values.length, running]);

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
    setMessage("Random input generated.");
    setState({ current: -1, found: -1, checked: [], done: false });
  };

  const run = async () => {
    const arr = parseInput(inputText);
    const t = Number(target);
    if (!arr.length || Number.isNaN(t)) {
      setMessage("Enter valid numeric input and target.");
      return;
    }

    setValues(arr);
    setRunning(true);
    setMessage("Searching...");
    const checked = [];

    for (let i = 0; i < arr.length; i++) {
      checked.push(i);
      setState({ current: i, found: -1, checked: [...checked], done: false });
      await sleep(getDelayFromSpeed(speedRef.current));

      if (arr[i] === t) {
        setState({ current: i, found: i, checked: [...checked], done: true });
        setMessage(`Element found at index ${i}.`);
        setRunning(false);
        return;
      }
    }

    setState((prev) => ({ ...prev, done: true, current: -1 }));
    setMessage("Element not present in array.");
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Linear Search Visualizer</CardTitle>
          <CardDescription>
            Linear Search scans each element one by one from left to right until it finds the target or reaches the end.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_auto_auto]">
            <Input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Comma separated numbers" />
            <Input value={target} onChange={(e) => setTarget(e.target.value)} type="number" placeholder="Target" />
            <Button variant="secondary" onClick={fillRandom} disabled={running}>
              Random
            </Button>
            <Button onClick={run} disabled={running}>
              {running ? "Searching..." : "Search"}
            </Button>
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
              <div className="relative overflow-hidden rounded-full border-4 border-sky-500/60 dark:border-sky-400/50">
                <div
                  ref={tubeScrollRef}
                  className="relative flex min-h-24 items-center gap-2 overflow-x-auto bg-linear-to-r from-sky-100/70 to-cyan-50/70 px-4 py-3 shadow-inner dark:from-sky-950/30 dark:to-cyan-950/30"
                >
                  {values.map((value, index) => {
                    const isCurrent = index === state.current && !state.done;
                    const isFound = index === state.found;
                    const isChecked = state.checked.includes(index);
                    return (
                      <div
                        key={`${value}-${index}`}
                        ref={index === state.current ? currentRef : null}
                        className={`flex-none whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                          isFound
                            ? "bg-emerald-600 text-white"
                            : isCurrent
                            ? "bg-amber-400 text-slate-900"
                            : isChecked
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

              <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-200">{message}</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Input Information</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>Values: {parsedInput.length}</p>
                <p>Invalid Entries: {invalidCount}</p>
                <p>Target: {target || "-"}</p>
                <p>Current Index: {state.current >= 0 ? state.current : "-"}</p>
                <p>Checked Elements: {state.checked.length}</p>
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
          <CardTitle className="text-center text-3xl">Linear Search Algorithm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="text-2xl font-semibold">Introduction</h3>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300">
              Linear Search checks each element one by one. It works on both sorted and unsorted arrays.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold">Time And Space Complexity</h3>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-base text-slate-700 dark:text-slate-300">
            <li>Best: O(1)</li>
            <li>Average: O(n)</li>
            <li>Worst: O(n)</li>
            <li>Space: O(1)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
