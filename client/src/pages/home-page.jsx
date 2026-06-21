import { createElement, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Binary, Grid2x2, Search, Shuffle, SplitSquareVertical, Waves } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";

const algorithmCards = [
  {
    title: "Bubble Sort",
    description: "Compare adjacent values and bubble larger values to the right.",
    to: "/algorithms/bubble-sort",
    icon: Waves,
  },
  {
    title: "Selection Sort",
    description: "Select the minimum element in each pass and place it in order.",
    to: "/algorithms/selection-sort",
    icon: Grid2x2,
  },
  {
    title: "Merge Sort",
    description: "Divide arrays recursively and merge sorted halves efficiently.",
    to: "/algorithms/merge-sort",
    icon: SplitSquareVertical,
  },
  {
    title: "Quick Sort",
    description: "Partition around a pivot and recursively sort partitions.",
    to: "/algorithms/quick-sort",
    icon: Shuffle,
  },
  {
    title: "Insertion Sort",
    description: "Insert each element into the correct place in a growing sorted section.",
    to: "/algorithms/insertion-sort",
    icon: Grid2x2,
  },
  {
    title: "Binary Search",
    description: "Find target quickly by repeatedly halving a sorted array.",
    to: "/algorithms/binary-search",
    icon: Search,
  },
  {
    title: "Linear Search",
    description: "Scan each element one by one to find the target.",
    to: "/algorithms/linear-search",
    icon: Search,
  },
  {
    title: "Sliding Window",
    description: "Move a fixed-size window over an array to inspect ranges.",
    to: "/algorithms/sliding-window",
    icon: Binary,
  },
];

const dataStructureCards = [
  {
    title: "Stack",
    description: "Visualize push, top, and pop operations in a vertical container.",
    to: "/data-structures/stack",
    icon: Binary,
  },
  {
    title: "Queue",
    description: "Visualize enqueue, front, and dequeue operations in a tube.",
    to: "/data-structures/queue",
    icon: Search,
  },
];

export function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const [showTopics, setShowTopics] = useState(false);
  const algorithmsRef = useRef(null);
  const dataStructuresRef = useRef(null);
  const topicsRef = useRef(null);

  useEffect(() => {
    const syncAuthState = () => setIsLoggedIn(Boolean(localStorage.getItem("token")));

    window.addEventListener("storage", syncAuthState);
    window.addEventListener("auth-changed", syncAuthState);
    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("auth-changed", syncAuthState);
    };
  }, []);

  const heroDescription = useMemo(() => {
    if (!isLoggedIn) {
      return "Sign in first to unlock interactive sorting and searching visualizers.";
    }
    return "Choose a topic to jump straight to the visualizer you want.";
  }, [isLoggedIn]);

  const scrollToAlgorithms = () => {
    algorithmsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToDataStructures = () => {
    dataStructuresRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExplore = () => {
    if (!showTopics) {
      setShowTopics(true);
      requestAnimationFrame(() => {
        topicsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] space-y-8 px-4 py-6 md:px-8 md:py-8">
      <section className="algo-hero-bg relative flex min-h-[calc(100vh-125px)] items-center overflow-hidden rounded-3xl border border-slate-200/70 p-8 shadow-lg dark:border-slate-700/60 md:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-300/40 blur-3xl dark:bg-cyan-400/20" />
        <div className="pointer-events-none absolute -bottom-16 left-10 h-52 w-52 rounded-full bg-indigo-400/35 blur-3xl dark:bg-indigo-500/20" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-300">Algorithm Visualizer</p>
          <h1 className="algo-hero-title mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Learn by seeing each step.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-700 dark:text-slate-200 md:text-lg">{heroDescription}</p>

          {!isLoggedIn ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/signin">Sign In</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to="/signup">Create Account</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-6">
              <Button onClick={handleExplore} className="min-w-52 justify-between">
                Explore Topics
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      {isLoggedIn && showTopics && (
        <div className="space-y-8">
          <section ref={topicsRef} className="grid gap-4 md:grid-cols-2 animate-[fadeSlideIn_420ms_ease-out]">
            <Card className="border-slate-200/80 bg-white/80 dark:border-slate-700/70 dark:bg-slate-900/65">
              <CardHeader>
                <CardTitle>Algorithms</CardTitle>
              </CardHeader>
              <CardContent>
                <Button variant="secondary" className="w-full justify-between" onClick={scrollToAlgorithms}>
                  Explore Algorithms
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 bg-white/80 dark:border-slate-700/70 dark:bg-slate-900/65">
              <CardHeader>
                <CardTitle>Data Structures</CardTitle>
              </CardHeader>
              <CardContent>
                <Button variant="secondary" className="w-full justify-between" onClick={scrollToDataStructures}>
                  Explore Data Structures
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </section>

          <section ref={algorithmsRef} className="space-y-4 animate-[fadeSlideIn_420ms_ease-out]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Algorithms</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Algorithms</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Sorting, searching, and traversal visualizers.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {algorithmCards.map(({ title, description, to, icon: Icon }) => (
                <Card key={title} className="group border-slate-200/80 bg-white/80 transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-slate-900/65">
                  <CardHeader>
                    <div className="mb-2 inline-flex w-fit rounded-md border border-slate-200 bg-slate-100 p-2 dark:border-slate-700 dark:bg-slate-800">
                      {createElement(Icon, { className: "h-4 w-4" })}
                    </div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="secondary" className="w-full justify-between">
                      <Link to={to}>
                        Open Visualizer
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section ref={dataStructuresRef} className="space-y-4 animate-[fadeSlideIn_420ms_ease-out]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Data Structures</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Data Structures</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Stack and queue visualizers.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dataStructureCards.map(({ title, description, to, icon: Icon }) => (
                <Card key={title} className="group border-slate-200/80 bg-white/80 transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-slate-900/65">
                  <CardHeader>
                    <div className="mb-2 inline-flex w-fit rounded-md border border-slate-200 bg-slate-100 p-2 dark:border-slate-700 dark:bg-slate-800">
                      {createElement(Icon, { className: "h-4 w-4" })}
                    </div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="secondary" className="w-full justify-between">
                      <Link to={to}>
                        Open Visualizer
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
