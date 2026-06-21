import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";

const SORT_META = {
  bubble: {
    title: "Bubble Sort",
    intro: "Bubble Sort repeatedly steps through the list, compares adjacent elements, and swaps them if necessary.",
    complexity: ["Best: O(n)", "Average: O(n^2)", "Worst: O(n^2)", "Space: O(1)"],
  },
  selection: {
    title: "Selection Sort",
    intro: "Selection Sort repeatedly selects the smallest element from an unsorted list and places it at the beginning.",
    complexity: ["Best: O(n^2)", "Average: O(n^2)", "Worst: O(n^2)", "Space: O(1)"],
  },
  merge: {
    title: "Merge Sort",
    intro: "Merge Sort is a divide and conquer algorithm that splits an array into halves, recursively sorts them, and merges them.",
    complexity: ["Best: O(n log n)", "Average: O(n log n)", "Worst: O(n log n)", "Space: O(n)"],
  },
  quick: {
    title: "Quick Sort",
    intro: "Quick Sort selects a pivot, partitions the array around it, and recursively sorts the subarrays.",
    complexity: ["Best: O(n log n)", "Average: O(n log n)", "Worst: O(n^2)", "Space: O(log n)"],
  },
  insertion: {
    title: "Insertion Sort",
    intro: "Insertion Sort builds a sorted section one item at a time by inserting each new element into its correct position.",
    complexity: ["Best: O(n)", "Average: O(n^2)", "Worst: O(n^2)", "Space: O(1)"],
  },
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getDelayFromSpeed = (value) => Math.max(40, (32 - value) * 12);

function parseInput(text) {
  return text
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((value) => !Number.isNaN(value));
}

function randomArray(size = 14, max = 80) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * max) + 5);
}

function cloneState(arr, active = []) {
  return { arr: [...arr], active: [...active] };
}

function getSortSteps(kind, input) {
  const arr = [...input];
  const steps = [cloneState(arr)];

  if (kind === "bubble") {
    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        steps.push(cloneState(arr, [j, j + 1]));
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push(cloneState(arr, [j, j + 1]));
        }
      }
    }
  }

  if (kind === "selection") {
    for (let i = 0; i < arr.length; i++) {
      let min = i;
      for (let j = i + 1; j < arr.length; j++) {
        steps.push(cloneState(arr, [min, j]));
        if (arr[j] < arr[min]) min = j;
      }
      if (min !== i) {
        [arr[i], arr[min]] = [arr[min], arr[i]];
        steps.push(cloneState(arr, [i, min]));
      }
    }
  }

  if (kind === "merge") {
    const mergeSort = (l, r) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);

      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;

      while (i < left.length && j < right.length) {
        arr[k] = left[i] <= right[j] ? left[i++] : right[j++];
        steps.push(cloneState(arr, [k]));
        k++;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        steps.push(cloneState(arr, [k]));
        k++;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        steps.push(cloneState(arr, [k]));
        k++;
      }
    };

    mergeSort(0, arr.length - 1);
  }

  if (kind === "quick") {
    const partition = (low, high) => {
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        steps.push(cloneState(arr, [j, high]));
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push(cloneState(arr, [i, j]));
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      steps.push(cloneState(arr, [i + 1, high]));
      return i + 1;
    };

    const quickSort = (low, high) => {
      if (low < high) {
        const p = partition(low, high);
        quickSort(low, p - 1);
        quickSort(p + 1, high);
      }
    };

    quickSort(0, arr.length - 1);
  }

  if (kind === "insertion") {
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      steps.push(cloneState(arr, [i]));

      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        steps.push(cloneState(arr, [j, j + 1]));
        j--;
      }

      arr[j + 1] = key;
      steps.push(cloneState(arr, [j + 1]));
    }
  }

  steps.push(cloneState(arr));
  return steps;
}

export function SortPage({ kind }) {
  const meta = SORT_META[kind];
  const [inputText, setInputText] = useState("18,5,24,7,11,3,29,14");
  const [speed, setSpeed] = useState(12);
  const [bars, setBars] = useState(parseInput("18,5,24,7,11,3,29,14"));
  const [activeIndexes, setActiveIndexes] = useState([]);
  const [running, setRunning] = useState(false);
  const speedRef = useRef(speed);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const max = useMemo(() => Math.max(...bars, 1), [bars]);
  const inputValues = useMemo(() => parseInput(inputText), [inputText]);
  const inputPartsCount = useMemo(
    () => inputText.split(",").map((part) => part.trim()).filter(Boolean).length,
    [inputText],
  );
  const invalidCount = Math.max(0, inputPartsCount - inputValues.length);

  const fillRandom = () => {
    const rand = randomArray();
    setInputText(rand.join(","));
    setBars(rand);
    setActiveIndexes([]);
  };

  const runSort = async () => {
    const values = [...inputValues];
    if (values.length < 2) return;

    setRunning(true);
    const steps = getSortSteps(kind, values);

    for (const step of steps) {
      setBars(step.arr);
      setActiveIndexes(step.active);
      await sleep(getDelayFromSpeed(speedRef.current));
    }

    setActiveIndexes([]);
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{meta.title} Visualizer</CardTitle>
          <CardDescription>{meta.intro}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
            <Input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Enter comma separated numbers" />
            <Button variant="secondary" onClick={fillRandom} disabled={running}>
              Random Array
            </Button>
            <Button onClick={runSort} disabled={running}>
              {running ? "Sorting..." : "Sort"}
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
            <div className="flex h-56 items-end gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40 md:h-64">
              {bars.map((value, index) => {
                const height = `${Math.max(8, (value / max) * 100)}%`;
                const isActive = activeIndexes.includes(index);
                return (
                  <div
                    key={`${value}-${index}`}
                    className={`flex min-w-[24px] flex-1 items-end justify-center rounded-t-md text-xs text-white transition-all ${
                      isActive ? "bg-orange-500" : "bg-slate-700 dark:bg-slate-500"
                    }`}
                    style={{ height }}
                  >
                    <span className="mb-1 px-1">{value}</span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Input Information</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>Values: {inputValues.length}</p>
                <p>Invalid Entries: {invalidCount}</p>
                <p>Min: {inputValues.length ? Math.min(...inputValues) : "-"}</p>
                <p>Max: {inputValues.length ? Math.max(...inputValues) : "-"}</p>
                <p>Status: {running ? "Running" : "Idle"}</p>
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
          <CardTitle className="text-center text-3xl">{meta.title} Algorithm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="text-2xl font-semibold">Introduction</h3>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300">{meta.intro}</p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold">Time And Space Complexity</h3>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-base text-slate-700 dark:text-slate-300">
            {meta.complexity.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
