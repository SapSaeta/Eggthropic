"use client";
import type { Course } from "@/lib/eggs";
import { Carton } from "./Illustration";
import { usePersonal } from "./store";
import { LIMIT } from "./trays";
import "./eggs.css";

export function LessonTray({ items }: { items: Course[] }) {
  const { dates } = usePersonal();
  const eggs = items.map((item) => {
    const done = Number(Object.hasOwn(dates, item.units[0].id));
    return { ...item, done, percent: done * 100 };
  });
  const route = items[0]?.lesson?.route;
  if (!route) return null;
  return (
    <div className="lesson-trays" data-course={route}>
      {Array.from({ length: Math.ceil(eggs.length / LIMIT) }, (_, i) => (
        <Carton
          key={i}
          index={i}
          eggs={eggs.slice(i * LIMIT, (i + 1) * LIMIT)}
          lessonLinks
        />
      ))}
    </div>
  );
}
