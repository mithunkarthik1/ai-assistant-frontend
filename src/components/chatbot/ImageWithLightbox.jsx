import { useState, useMemo } from "react";
import { Image as ImageIcon, ZoomIn, Maximize2, X } from "lucide-react";
import { API_HOST } from "../../constants/config";
import { useEscapeKey } from "../../hooks/useEscapeKey";

export default function ImageWithLightbox({ src, alt, isDark }) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEscapeKey(isOpen, () => setIsOpen(false));

  const fullSrc = useMemo(() => {
    if (!src) return "";
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    return `${API_HOST}${src.startsWith("/") ? "" : "/"}${src}`;
  }, [src]);

  const openLightbox = () => {
    setZoomLevel(1);
    setIsOpen(true);
  };

  return (
    <>
      <figure
        className={`my-4 rounded-xl overflow-hidden border shadow-xs transition-all duration-200 group ${
          isDark
            ? "border-zinc-800 bg-zinc-900/90 hover:border-indigo-600/60"
            : "border-slate-200 bg-white hover:border-indigo-300"
        }`}
      >
        <div
          className={`px-3 py-2 border-b flex items-center justify-between text-xs font-medium ${
            isDark
              ? "border-zinc-800 bg-zinc-950/60 text-zinc-300"
              : "border-slate-100 bg-slate-50 text-slate-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold">
              {alt || "Embedded Diagram / Image"}
            </span>
          </div>
          <button
            type="button"
            onClick={openLightbox}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer border ${
              isDark
                ? "bg-zinc-800 hover:bg-zinc-700 text-indigo-300 border-zinc-700"
                : "bg-white hover:bg-slate-100 text-indigo-600 border-slate-200"
            }`}
            title="Open high-resolution view in Lightbox"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Enlarge</span>
          </button>
        </div>

        <div
          className="relative cursor-pointer overflow-hidden p-2 flex items-center justify-center bg-black/5"
          onClick={openLightbox}
        >
          <img
            src={fullSrc}
            alt={alt || "Diagram"}
            loading="lazy"
            className="max-h-[380px] w-auto object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 bg-indigo-950/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="bg-black/75 text-white text-xs px-2.5 py-1 rounded-full shadow-md backdrop-blur-xs flex items-center gap-1.5 font-medium">
              <ZoomIn className="w-3.5 h-3.5" /> Click to view full image
            </span>
          </div>
        </div>
      </figure>

      {isOpen && (
        <div
          style={{ zIndex: 90 }}
          className="fixed inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-5xl flex items-center justify-between py-2 px-4 mb-2 bg-zinc-900 text-white rounded-lg border border-zinc-800 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold truncate max-w-md">
                {alt || "Diagram Preview"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                className="px-2.5 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 border border-zinc-700 cursor-pointer font-bold"
                title="Zoom Out"
              >
                -
              </button>
              <span className="text-xs font-mono text-zinc-400 w-12 text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                className="px-2.5 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 border border-zinc-700 cursor-pointer font-bold"
                title="Zoom In"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-2.5 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 border border-zinc-700 cursor-pointer"
                title="Reset Zoom"
              >
                100%
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 ml-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 w-full max-w-6xl overflow-auto flex items-center justify-center p-2 rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullSrc}
              alt={alt || "Diagram"}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: "center center",
                transition: "transform 0.15s ease-out",
              }}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
