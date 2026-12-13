"use client";
import { useEffect, useRef, useState } from "react";
import { Headphones, SkipForward } from "lucide-react";

export function Podcast({
  audio,
  seconds,
}: {
  audio?: string;
  seconds?: number;
}) {
  const [file, setFile] = useState<File>();
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);
  const src = url || audio;
  return (
    <div className="mt-5 border-t border-paper-line pt-4 text-sm">
      <div className="flex items-center gap-2 font-semibold">
        <Headphones size={17} />
        Pódcast del tema
      </div>
      {src && (
        <>
          {file && <p className="mt-2 truncate">{file.name}</p>}
          <audio
            className="w-full mt-2"
            ref={player}
            src={src}
            controls
            preload="metadata"
            onError={() => setError(true)}
            onLoadedMetadata={() => setError(false)}
          />
          {error && (
            <p role="alert">
              No se puede reproducir este archivo. Prueba con un MP3.
            </p>
          )}
          {seconds !== undefined && !error && (
            <button
              className="flex items-center gap-1 mt-2 cursor-pointer text-teja-dark"
              onClick={() => {
                if (player.current) player.current.currentTime = seconds;
              }}
            >
              <SkipForward size={14} />
              Ir al minuto {Math.floor(seconds / 60)}:
              {String(seconds % 60).padStart(2, "0")}
            </button>
          )}
        </>
      )}
      <label className="inline-block cursor-pointer mt-2 text-teja-dark underline underline-offset-4 focus-within:ring-2">
        {src ? "Cambiar audio" : "Abrir audio de NotebookLM"}
        <input
          type="file"
          accept="audio/*,.m4a,.mp3,.wav"
          className="sr-only"
          onChange={(e) => {
            const entry = e.target.files?.[0];
            if (entry) {
              setFile(entry);
              setError(false);
              setUrl(URL.createObjectURL(entry));
            }
            e.target.value = "";
          }}
        />
      </label>
      <p className="text-xs leading-5 text-ink-soft mt-2">
        El archivo se reproduce en tu dispositivo. Al salir del tema tendrás que
        volver a elegirlo.
      </p>
    </div>
  );
}
