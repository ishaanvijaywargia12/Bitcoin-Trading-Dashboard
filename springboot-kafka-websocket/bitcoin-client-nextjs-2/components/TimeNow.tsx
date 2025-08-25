// components/TimeNow.tsx
"use client";
import { useEffect, useState } from "react";

export default function TimeNow() {
  const [now, setNow] = useState("");

  useEffect(() => {
    const update = () => setNow(new Date().toLocaleTimeString());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return <span>{now}</span>;
}