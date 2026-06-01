"use client";

import { useEffect, useMemo, useState } from "react";

type View = "landing" | "app";
type BoardKey = "study" | "personal";
type TaskStatus = "todo" | "inProgress" | "completed";
type Priority = "Low" | "Medium" | "High";

type Task = {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
};

type Board = {
  name: string;
  description: string;
  tasks: Task[];
};

type BoardsState = Record<BoardKey, Board>;

const STORAGE_KEY = "task-planner-boards";

const initialBoards: BoardsState = {
  study: {
    name: "Study Board",
    description: "Coursework, labs, exam prep, and revision tasks.",
    tasks: [],
  },
  personal: {
    name: "Personal Projects",
    description: "Portfolio work, side-project launches, and life admin.",
    tasks: [],
  },
};

const statusColumns: { key: TaskStatus; label: string }[] = [
  { key: "todo", label: "To Do" },
  { key: "inProgress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

const priorityStyles: Record<Priority, string> = {
  Low: "bg-slate-100 text-slate-700 ring-slate-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  High: "bg-rose-50 text-rose-700 ring-rose-200",
};

const priorityDotStyles: Record<Priority, string> = {
  Low: "bg-slate-400",
  Medium: "bg-amber-400",
  High: "bg-rose-500",
};

const boardButtonBase =
  "group w-full rounded-2xl border px-4 py-3 text-left transition-all duration-200";

function buildTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getNextStatus(status: TaskStatus, direction: "left" | "right") {
  const order: TaskStatus[] = ["todo", "inProgress", "completed"];
  const currentIndex = order.indexOf(status);
  const nextIndex = direction === "left" ? currentIndex - 1 : currentIndex + 1;
  return order[nextIndex] ?? status;
}

function IconSpark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m12 4 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </svg>
  );
}

function IconWorkflow() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="14.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="9" y="13.5" width="6" height="6" rx="1.5" />
      <path d="M9.5 7.5h5" />
      <path d="M12 10.5v3" />
    </svg>
  );
}

function IconArrowDown() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("landing");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [boards, setBoards] = useState<BoardsState>(() => {
    if (typeof window === "undefined") {
      return initialBoards;
    }

    try {
      const storedBoards = window.localStorage.getItem(STORAGE_KEY);
      return storedBoards
        ? (JSON.parse(storedBoards) as BoardsState)
        : initialBoards;
    } catch {
      return initialBoards;
    }
  });
  const [activeBoard, setActiveBoard] = useState<BoardKey>("study");
  const [searchQuery, setSearchQuery] = useState("");
  const [highPriorityOnly, setHighPriorityOnly] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium" as Priority,
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
  }, [boards]);

  const activeBoardData = boards[activeBoard];

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeBoardData.tasks.filter((task) => {
      const matchesPriority = !highPriorityOnly || task.priority === "High";
      const matchesSearch =
        query.length === 0 ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query);

      return matchesPriority && matchesSearch;
    });
  }, [activeBoardData.tasks, highPriorityOnly, searchQuery]);

  const visibleCounts = useMemo(() => {
    return statusColumns.reduce<Record<TaskStatus, number>>(
      (acc, column) => {
        acc[column.key] = filteredTasks.filter(
          (task) => task.status === column.key,
        ).length;
        return acc;
      },
      { todo: 0, inProgress: 0, completed: 0 },
    );
  }, [filteredTasks]);

  const totalTaskCount = useMemo(
    () =>
      Object.values(boards).reduce((sum, board) => sum + board.tasks.length, 0),
    [boards],
  );

  const updateTaskStatus = (taskId: string, direction: "left" | "right") => {
    setBoards((currentBoards) => ({
      ...currentBoards,
      [activeBoard]: {
        ...currentBoards[activeBoard],
        tasks: currentBoards[activeBoard].tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: getNextStatus(task.status, direction) }
            : task,
        ),
      },
    }));
  };

  const deleteTask = (taskId: string) => {
    setBoards((currentBoards) => ({
      ...currentBoards,
      [activeBoard]: {
        ...currentBoards[activeBoard],
        tasks: currentBoards[activeBoard].tasks.filter(
          (task) => task.id !== taskId,
        ),
      },
    }));
  };

  const addTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = formData.title.trim();
    const description = formData.description.trim();

    if (!title || !description) {
      return;
    }

    const nextTask: Task = {
      id: buildTaskId(),
      title,
      description,
      priority: formData.priority,
      status: "todo",
    };

    setBoards((currentBoards) => ({
      ...currentBoards,
      [activeBoard]: {
        ...currentBoards[activeBoard],
        tasks: [nextTask, ...currentBoards[activeBoard].tasks],
      },
    }));

    setFormData({ title: "", description: "", priority: "Medium" });
  };

  return (
    <main className="min-h-screen bg-[#F7F8FA] text-slate-900 selection:bg-[#DEEBFF] selection:text-[#0C66E4]">
      {view === "landing" ? (
        <section className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(12,102,228,0.14),_transparent_48%)]" />
          <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 pb-16 pt-6 lg:px-10">
            <header className="sticky top-0 z-20 mb-14 rounded-full border border-white/70 bg-white/90 px-5 py-3 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur xl:px-7">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-10">
                  <button
                    type="button"
                    onClick={() => setView("landing")}
                    className="flex items-center gap-3 text-left"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0C66E4] text-sm font-bold text-white shadow-lg shadow-blue-500/20">
                      TP
                    </div>
                    <div>
                      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[#0C66E4]">
                        Student workflow suite
                      </p>
                      <p className="text-lg font-semibold tracking-tight text-slate-900">
                        Task Planner
                      </p>
                    </div>
                  </button>
                  <nav className="hidden items-center gap-6 md:flex">
                    {[
                      {
                        label: "Features",
                        items: [
                          "Agile Kanban Boards",
                          "Sprint Backlogs",
                          "Real time Search Filters",
                        ],
                      },
                      {
                        label: "Templates",
                        items: [
                          "Exam Preparation",
                          "Software Engineering Lab",
                          "Personal Daily Habits",
                        ],
                      },
                      {
                        label: "Plans",
                        items: ["Student Free Tier", "Campus Enterprise"],
                      },
                    ].map((menu) => (
                      <div key={menu.label} className="relative group">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdown(
                              openDropdown === menu.label ? null : menu.label
                            )
                          }
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-[#0C66E4]"
                        >
                          {menu.label}
                          <IconArrowDown />
                        </button>
                        {openDropdown === menu.label && (
                          <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-slate-200 bg-white shadow-lg">
                            {menu.items.map((item) => (
                              <button
                                key={item}
                                type="button"
                                className="block w-full px-4 py-3 text-left text-sm font-medium text-slate-700 transition first:rounded-t-xl last:rounded-b-xl hover:bg-blue-50 hover:text-[#0C66E4]"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </nav>
                </div>
                <button
                  type="button"
                  onClick={() => setView("app")}
                  className="rounded-xl bg-[#0C66E4] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(12,102,228,0.28)] transition hover:bg-[#0055CC]"
                >
                  Get it free
                </button>
              </div>
            </header>

            <div className="grid flex-1 items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="max-w-2xl">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-[#0C66E4]">
                  <span className="h-2 w-2 rounded-full bg-[#0C66E4]" />
                  Jira inspired planning for academic teams
                </div>
                <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-slate-950 md:text-6xl lg:text-7xl">
                  Move work forward. For students, by students.
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 md:text-xl">
                  The ultimate Kanban board and task management workspace built
                  to streamline your assignments, study goals, and projects.
                  100% Free.
                </p>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setView("app")}
                    className="rounded-2xl bg-[#0C66E4] px-6 py-4 text-base font-semibold text-white shadow-[0_14px_40px_rgba(12,102,228,0.28)] transition hover:bg-[#0055CC]"
                  >
                    Get it free now
                  </button>
                  <button
                    type="button"
                    className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition hover:border-[#0C66E4] hover:bg-blue-50 hover:text-[#0C66E4]"
                  >
                    Watch demo
                  </button>
                </div>
                <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Zero setup
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#0C66E4]" />
                    Browser persistence
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                    Multi board workflows
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-10 h-48 w-48 rounded-full bg-blue-200/40 blur-3xl" />
                <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-200/30 blur-3xl" />
                <div className="relative rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.10)] backdrop-blur">
                  <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                        Workspace Preview
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        Semester Delivery Board
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-rose-300" />
                      <span className="h-3 w-3 rounded-full bg-amber-300" />
                      <span className="h-3 w-3 rounded-full bg-emerald-300" />
                    </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-3">
                    {[
                      {
                        title: "To Do",
                        cards: [
                          ["Exam prep checklist", "High"],
                          ["Team notes cleanup", "Medium"],
                        ],
                      },
                      {
                        title: "In Progress",
                        cards: [["UX prototype polish", "Medium"]],
                      },
                      {
                        title: "Completed",
                        cards: [
                          ["Sprint planning", "Low"],
                          ["Research outline", "High"],
                        ],
                      },
                    ].map((column) => (
                      <div
                        key={column.title}
                        className="rounded-2xl bg-[#F7F8FA] p-3"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-800">
                            {column.title}
                          </h3>
                          <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500 shadow-sm">
                            {column.cards.length}
                          </span>
                        </div>
                        <div className="space-y-3">
                          {column.cards.map(([title, priority]) => (
                            <div
                              key={title}
                              className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
                            >
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <p className="text-sm font-semibold text-slate-800">
                                  {title}
                                </p>
                                <span
                                  className={`rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ${priorityStyles[priority as Priority]}`}
                                >
                                  {priority}
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-100">
                                <div
                                  className={`h-2 rounded-full ${
                                    priority === "High"
                                      ? "bg-rose-400"
                                      : priority === "Medium"
                                        ? "bg-amber-400"
                                        : "bg-slate-300"
                                  } ${title === "UX prototype polish" ? "w-3/5" : title === "Sprint planning" ? "w-full" : "w-2/3"}`}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <section className="mt-24 rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:p-10">
              <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0C66E4]">
                    Feature highlights
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    Structured like enterprise software, tailored for student
                    velocity.
                  </h2>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-slate-600">
                  Purpose built to feel premium and dependable from day one,
                  with elegant boards, instant filtering, and organization
                  patterns inspired by modern work management tools.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    icon: <IconWorkflow />,
                    title: "Agile Frameworks for Labs",
                    text: "Turn assignments and deliverables into clear sprint-style progress lanes.",
                  },
                  {
                    icon: <IconSearch />,
                    title: "Real-time Search",
                    text: "Find task titles and descriptions instantly with responsive client-side filtering.",
                  },
                  {
                    icon: <IconLayers />,
                    title: "Multi-Board Workspaces",
                    text: "Separate coursework from personal initiatives without losing focus or structure.",
                  },
                  {
                    icon: <IconSpark />,
                    title: "High-Priority Focus",
                    text: "Cut through noise with a one-click spotlight on the most urgent work items.",
                  },
                ].map((feature) => (
                  <article
                    key={feature.title}
                    className="rounded-3xl border border-slate-200 bg-[#FCFCFD] p-6 transition hover:-translate-y-0.5 hover:border-[#0C66E4] hover:shadow-lg hover:shadow-blue-200"
                  >
                    <div className="mb-5 inline-flex rounded-2xl bg-[#DEEBFF] p-3 text-[#0C66E4]">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {feature.text}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="mt-20 rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:p-10">
              <div className="mb-8">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0C66E4]">
                  How it works
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Three simple steps to master your workflow.
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    step: "1",
                    title: "Create a Custom Board",
                    text: "Choose between Study or Personal contexts to organize your work exactly how you need it.",
                  },
                  {
                    step: "2",
                    title: "Log your Assignments",
                    text: "Input titles, quick descriptions, and assign priority metrics to keep focused on what matters.",
                  },
                  {
                    step: "3",
                    title: "Shift & Track",
                    text: "Seamlessly click direction buttons to transition states from To Do to Completed with one click.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-slate-200 bg-[#FCFCFD] p-6 transition hover:border-[#0C66E4] hover:shadow-lg hover:shadow-blue-100"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0C66E4] text-lg font-bold text-white">
                      {item.step}
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-20 rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:p-10">
              <div className="mb-8">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0C66E4]">
                  Social proof
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Trusted by students worldwide.
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    text: "Task Planner transformed how I manage my FYP project deadlines. The multi-board setup keeps coursework separate from personal goals, exactly what I needed.",
                    author: "Salar",
                    role: "Final Year Engineering Student",
                  },
                  {
                    text: "The local storage feature is a lifesaver during exam weeks. I can trust that my tasks are always saved.This gives me peace of mind, as I do not have to worry about losing my data.",
                    author: "Mansoor",
                    role: "Computer Science Undergrad",
                  },
                ].map((testimonial, idx) => (
                  <blockquote
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-[#FCFCFD] p-6 transition hover:border-[#0C66E4] hover:shadow-lg hover:shadow-blue-100"
                  >
                    <p className="leading-7 text-slate-700">
                      &ldquo;{testimonial.text}&rdquo;
                    </p>
                    <footer className="mt-4 border-t border-slate-200 pt-4">
                      <p className="font-semibold text-slate-900">
                        {testimonial.author}
                      </p>
                      <p className="text-sm text-slate-500">{testimonial.role}</p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>

            <section className="mt-20 rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:p-10">
              <div className="mb-8 text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0C66E4]">
                  Pricing
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                  Transparent pricing for every student.
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    name: "Student Plan",
                    price: "$0",
                    period: "Free Forever",
                    features: [
                      "Unlimited tasks",
                      "2 active boards",
                      "Local browser backup",
                    ],
                    highlight: true,
                  },
                  {
                    name: "Pro Tier",
                    price: "$200",
                    period: "/ month",
                    features: [
                      "Cloud database sync",
                      "Unlimited team collaborations",
                      "Advanced metrics",
                    ],
                    highlight: false,
                  },
                ].map((plan) => (
                  <div
                    key={plan.name}
                    className={`rounded-2xl border p-8 transition hover:shadow-lg ${
                      plan.highlight
                        ? "border-[#0C66E4] bg-[#E9F2FF] ring-2 ring-[#0C66E4] hover:shadow-blue-300"
                        : "border-slate-200 bg-[#FCFCFD] hover:border-[#0C66E4] hover:shadow-blue-100"
                    }`}
                  >
                    <div className="mb-6">
                      <h3 className="text-xl font-bold text-slate-900">
                        {plan.name}
                      </h3>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-4xl font-bold text-slate-900">
                          {plan.price}
                        </span>
                        <span className="text-sm font-medium text-slate-600">
                          {plan.period}
                        </span>
                      </div>
                    </div>
                    <ul className="space-y-3 border-t border-slate-200 pt-6">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-3 text-sm text-slate-700"
                        >
                          <span className="mt-1 h-2 w-2 rounded-full bg-[#0C66E4] flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    {plan.highlight && (
                      <button
                        type="button"
                        className="mt-6 w-full rounded-xl bg-[#0C66E4] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(12,102,228,0.28)] transition hover:bg-[#0055CC]"
                      >
                        Start Free
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      ) : (
        <section className="flex min-h-screen bg-[#F7F8FA]">
          <aside className="flex w-full max-w-[300px] flex-col border-r border-slate-200 bg-[#FAFBFC] px-5 py-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0C66E4] text-sm font-bold text-white shadow-lg shadow-blue-500/20">
                  TP
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0C66E4]">
                    Task Planner
                  </p>
                  <p className="text-sm text-slate-500">
                    {totalTaskCount} tracked items
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Boards
              </p>
              <div className="space-y-3">
                {(Object.keys(boards) as BoardKey[]).map((boardKey) => {
                  const board = boards[boardKey];
                  const isActive = boardKey === activeBoard;

                  return (
                    <button
                      key={boardKey}
                      type="button"
                      onClick={() => setActiveBoard(boardKey)}
                      className={`${boardButtonBase} ${
                        isActive
                          ? "border-[#B3D4FF] bg-[#E9F2FF] shadow-sm"
                          : "border-slate-200 bg-white hover:border-[#0C66E4] hover:bg-blue-50 hover:shadow-md"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {board.name}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {board.description}
                          </p>
                        </div>
                        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                          {board.tasks.length}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Quick Filters
              </p>
              <button
                type="button"
                onClick={() => setHighPriorityOnly((current) => !current)}
                className={`mt-4 flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                  highPriorityOnly
                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:shadow-md hover:shadow-rose-100"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0C66E4] hover:bg-blue-50 hover:text-[#0C66E4]"
                }`}
              >
                <span>🔥 High Priority Only</span>
                <span
                  className={`h-5 w-10 rounded-full p-0.5 transition ${
                    highPriorityOnly ? "bg-rose-200" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white shadow-sm transition ${
                      highPriorityOnly ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            </div>

            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Active Snapshot
              </p>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Visible tasks</span>
                  <span className="font-semibold text-slate-900">
                    {filteredTasks.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Search query</span>
                  <span className="max-w-[120px] truncate font-semibold text-slate-900">
                    {searchQuery || "None"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Priority mode</span>
                  <span className="font-semibold text-slate-900">
                    {highPriorityOnly ? "High only" : "All tasks"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-8">
              <button
                type="button"
                onClick={() => setView("landing")}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#0C66E4] hover:bg-blue-50 hover:text-[#0C66E4] hover:shadow-md"
              >
                Back to Home
              </button>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur lg:px-8">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#0C66E4]">
                    {activeBoardData.name}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                    Manage your workflow with clarity.
                  </h2>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="relative min-w-[280px] flex-1 sm:min-w-[360px]">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <IconSearch />
                    </span>
                    <input
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search tasks, descriptions, or key deliverables"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0C66E4] focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </label>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white shadow-sm">
                    AZ
                  </div>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-auto px-6 py-6 lg:px-8">
              <section className="mb-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#0C66E4]">
                      Add work item
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                      Create a new task for {activeBoardData.name}
                    </h3>
                  </div>
                  <p className="max-w-2xl text-sm leading-7 text-slate-600">
                    Capture titles, descriptions, and urgency in one place, then
                    push work into your board instantly.
                  </p>
                </div>
                <form
                  onSubmit={addTask}
                  className="grid gap-4 xl:grid-cols-[1.2fr_1.6fr_0.65fr_auto]"
                >
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Title
                    </span>
                    <input
                      value={formData.title}
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                      placeholder="e.g. Draft chemistry summary"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0C66E4] focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Description
                    </span>
                    <input
                      value={formData.description}
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Add details, notes, and desired outcome"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0C66E4] focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-slate-700">
                      Priority
                    </span>
                    <select
                      value={formData.priority}
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          priority: event.target.value as Priority,
                        }))
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#0C66E4] focus:bg-white focus:ring-4 focus:ring-blue-100"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </label>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-[#0C66E4] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(12,102,228,0.25)] transition hover:bg-[#0055CC] xl:w-auto"
                    >
                      + Add Task
                    </button>
                  </div>
                </form>
              </section>

              <section className="grid gap-5 xl:grid-cols-3">
                {statusColumns.map((column) => {
                  const columnTasks = filteredTasks.filter(
                    (task) => task.status === column.key,
                  );

                  return (
                    <div
                      key={column.key}
                      className="rounded-[2rem] border border-slate-200 bg-[#FAFBFC] p-4 shadow-sm"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                            {column.label}
                          </h3>
                          <p className="text-sm text-slate-500">
                            {visibleCounts[column.key]} item
                            {visibleCounts[column.key] === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                          {visibleCounts[column.key]}
                        </span>
                      </div>

                      <div className="space-y-4">
                        {columnTasks.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-10 text-center text-sm italic text-slate-400">
                            No tasks active
                          </div>
                        ) : (
                          columnTasks.map((task) => (
                            <article
                              key={task.id}
                              className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)]"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`h-2.5 w-2.5 rounded-full ${priorityDotStyles[task.priority]}`}
                                    />
                                    <h4 className="truncate text-sm font-semibold text-slate-900">
                                      {task.title}
                                    </h4>
                                  </div>
                                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                                    {task.description}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => deleteTask(task.id)}
                                  className="rounded-xl px-2 py-1 text-sm font-semibold text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
                                  aria-label={`Delete ${task.title}`}
                                >
                                  ×
                                </button>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-1 text-[0.72rem] font-semibold ring-1 ${priorityStyles[task.priority]}`}
                                >
                                  {task.priority} Priority
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateTaskStatus(task.id, "left")
                                    }
                                    disabled={task.status === "todo"}
                                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-[#0C66E4] hover:bg-blue-50 hover:text-[#0C66E4] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    ←
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateTaskStatus(task.id, "right")
                                    }
                                    disabled={task.status === "completed"}
                                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-[#0C66E4] hover:bg-blue-50 hover:text-[#0C66E4] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    →
                                  </button>
                                </div>
                              </div>
                            </article>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </section>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
