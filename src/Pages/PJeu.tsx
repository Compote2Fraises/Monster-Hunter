import { useEffect, useRef, useState } from "react";
import astronautSpritesheet from "../assets/perso.png";
import backgroundMusic from "../assets/musicSpace.mp3";
import mapTmxRaw from "../assets/Map.tmx?raw";

type Direction = "down" | "left" | "right" | "up";

type CollisionRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type DoorZone = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isOpen: boolean;
  alreadyOpened: boolean;
};

type DoorEffectType =
  | "invert_controls"
  | "flip_top_bottom"
  | "flip_left_right"
  | "sound_variation"
  | "teleport"
  | "lose_points"
  | "upside_down_player"
  | "moonwalk"
  | "none";

type DoorOutcome = {
  effect: DoorEffectType;
  label: string;
  pointDelta?: number;
};

type TilesetInfo = {
  firstGid: number;
  tileWidth: number;
  tileHeight: number;
  columns: number;
  imageSrc: string;
  image?: HTMLImageElement;
};

type TileLayerData = {
  name: string;
  width: number;
  height: number;
  gids: number[];
};

const DIRECTION_ROW_INDEX: Record<Direction, number> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

const BASE_VOLUME = 0.25;
const BASE_PLAYBACK_RATE = 1.0;

const DOOR_EFFECT_POOL: DoorOutcome[] = [
  ...Array.from({ length: 3 }, () => ({
    effect: "invert_controls" as const,
    label: "Contrôles inversés (gauche ↔ droite)",
  })),
  {
    effect: "flip_top_bottom",
    label: "Écran inversé (haut ↔ bas)",
  },
  {
    effect: "flip_left_right",
    label: "Écran inversé (droite ↔ gauche)",
  },
  ...Array.from({ length: 3 }, () => ({
    effect: "sound_variation" as const,
    label: "Variation sonore",
  })),
  ...Array.from({ length: 2 }, () => ({
    effect: "teleport" as const,
    label: "Téléportation",
  })),
  ...Array.from({ length: 2 }, () => ({
    effect: "lose_points" as const,
    pointDelta: -1,
    label: "-1 point",
  })),
  ...Array.from({ length: 2 }, () => ({
    effect: "lose_points" as const,
    pointDelta: -2,
    label: "-2 points",
  })),
  {
    effect: "lose_points",
    pointDelta: -3,
    label: "-3 points",
  },
  ...Array.from({ length: 2 }, () => ({
    effect: "upside_down_player" as const,
    label: "Personnage retourné",
  })),
  ...Array.from({ length: 2 }, () => ({
    effect: "moonwalk" as const,
    label: "Moonwalk",
  })),
  ...Array.from({ length: 10 }, () => ({
    effect: "none" as const,
    label: "Porte sans action",
  })),
];

function drawRandomDoorOutcome(): DoorOutcome {
  const index = Math.floor(Math.random() * DOOR_EFFECT_POOL.length);
  return DOOR_EFFECT_POOL[index];
}

const FALLBACK_DOORS: Array<{ id: string; x: number; y: number; w: number; h: number }> = [
  { id: "80", x: 160, y: 160, w: 32, h: 31 },
  { id: "81", x: 128, y: 479.375, w: 33.3125, h: 32 },
  { id: "82", x: 191.739, y: 671.174, w: 33.6087, h: 33.7391 },
  { id: "83", x: 95, y: 831.818, w: 34.0909, h: 32.4545 },
  { id: "84", x: 574, y: 832.273, w: 35.1818, h: 32.3636 },
  { id: "86", x: 543.75, y: 704.375, w: 33.625, h: 32.875 },
  { id: "88", x: 351.636, y: 736.364, w: 34.3636, h: 31.4545 },
  { id: "89", x: 413.091, y: 542.727, w: 41.2727, h: 33.6364 },
  { id: "90", x: 350.625, y: 416.25, w: 34.5, h: 31 },
  { id: "91", x: 383.455, y: 224.545, w: 34, h: 33.2727 },
  { id: "92", x: 601.375, y: 126.25, w: 43.25, h: 35 },
  { id: "93", x: 637.375, y: 383.75, w: 37.125, h: 33.375 },
  { id: "94", x: 542.727, y: 702.909, w: 34.5455, h: 34.3636 },
  { id: "95", x: 573.545, y: 831.182, w: 37.8182, h: 33.9091 },
  { id: "96", x: 798, y: 383.5, w: 40.25, h: 33 },
  { id: "97", x: 831.818, y: 574.364, w: 35.6364, h: 32.7273 },
  { id: "98", x: 895.25, y: 669.875, w: 34.75, h: 35.375 },
  { id: "99", x: 991.375, y: 830, w: 34.875, h: 35.625 },
  { id: "100", x: 895.875, y: 224.25, w: 33.625, h: 32.5 },
  { id: "101", x: 958.125, y: 64.125, w: 37.875, h: 31.125 },
  { id: "102", x: 1085.45, y: 159.455, w: 36, h: 33.8182 },
  { id: "104", x: 1020.55, y: 382.182, w: 42, h: 37.8182 },
  { id: "105", x: 1116.88, y: 576.125, w: 37.5, h: 33.375 },
  { id: "107", x: 1213.45, y: 704.364, w: 36.5455, h: 32.5455 },
  { id: "108", x: 1245.88, y: 416.5, w: 37.25, h: 32.375 },
  { id: "109", x: 1273, y: 192, w: 41, h: 31.5 },
  { id: "110", x: 1338.5, y: 352.5, w: 38, h: 31.5 },
  { id: "111", x: 1438.25, y: 128.25, w: 36.75, h: 31.375 },
  { id: "112", x: 1471.63, y: 448.625, w: 35.375, h: 30.75 },
  { id: "113", x: 1407, y: 607.375, w: 35.5, h: 32.625 },
  { id: "114", x: 1470.75, y: 800.5, w: 38.75, h: 33.75 },
];

const assetImagesMap = import.meta.glob("../assets/**/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const externalTilesetDocsMap = import.meta.glob("../assets/**/*.{xml,tsx}", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function resolveTilesetImageSrc(sourceAttr: string): string {
  const cleanFileName = (sourceAttr.split("/").pop()?.split("\\").pop() ?? "").toLowerCase();
  if (cleanFileName) {
    for (const [path, url] of Object.entries(assetImagesMap)) {
      const assetName = (path.split("/").pop() ?? "").toLowerCase();
      if (assetName === cleanFileName) {
        return url;
      }
    }
  }

  if (!sourceAttr) return "";
  if (sourceAttr.startsWith("http") || sourceAttr.startsWith("/") || sourceAttr.startsWith("data:")) {
    return sourceAttr;
  }

  try {
    return new URL(`../assets/${cleanFileName}`, import.meta.url).href;
  } catch {
    return sourceAttr;
  }
}

function findExternalTilesetXml(sourceAttr: string): string | null {
  const rawBaseName = sourceAttr.split("/").pop()?.split("\\").pop() ?? "";
  const cleanName = rawBaseName.toLowerCase();
  const cleanNameSwapExt = cleanName.endsWith(".tsx")
    ? cleanName.replace(/\.tsx$/i, ".xml")
    : cleanName.replace(/\.xml$/i, ".tsx");
  if (!cleanName) return null;

  for (const [path, rawContent] of Object.entries(externalTilesetDocsMap)) {
    const fileName = (path.split("/").pop() ?? "").toLowerCase();
    if (fileName === cleanName || fileName === cleanNameSwapExt) {
      return rawContent;
    }
  }
  return null;
}

function getObjectBounds(objEl: Element): CollisionRect | null {
  const baseX = Number(objEl.getAttribute("x") ?? 0);
  const baseY = Number(objEl.getAttribute("y") ?? 0);
  const attrW = Number(objEl.getAttribute("width") ?? 0);
  const attrH = Number(objEl.getAttribute("height") ?? 0);

  if (attrW > 0 && attrH > 0) {
    return { x: baseX, y: baseY, width: attrW, height: attrH };
  }

  const polyEl = objEl.querySelector("polygon, polyline");
  const pointsAttr = polyEl?.getAttribute("points")?.trim();
  if (!pointsAttr) {
    return { x: baseX, y: baseY, width: 32, height: 32 };
  }

  const coords = pointsAttr
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number))
    .filter(([px, py]) => Number.isFinite(px) && Number.isFinite(py));

  if (coords.length === 0) {
    return { x: baseX, y: baseY, width: 32, height: 32 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const [px, py] of coords) {
    const absX = baseX + px;
    const absY = baseY + py;
    if (absX < minX) minX = absX;
    if (absY < minY) minY = absY;
    if (absX > maxX) maxX = absX;
    if (absY > maxY) maxY = absY;
  }

  return {
    x: minX,
    y: minY,
    width: Math.max(16, maxX - minX),
    height: Math.max(16, maxY - minY),
  };
}

function parseCsvGids(rawText: string): number[] {
  return rawText
    .replace(/\s+/g, "")
    .split(",")
    .filter((token) => token.length > 0)
    .map((token) => Number(token) || 0);
}

function parseUncompressedBase64Gids(rawBase64: string): number[] {
  const cleanBase64 = rawBase64.replace(/\s+/g, "");
  const binaryString = atob(cleanBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const view = new DataView(bytes.buffer);
  const gids: number[] = [];
  for (let offset = 0; offset + 3 < view.byteLength; offset += 4) {
    gids.push(view.getUint32(offset, true));
  }
  return gids;
}

function parseTmxMap(xmlString: string): {
  rects: CollisionRect[];
  doors: DoorZone[];
  tilesets: TilesetInfo[];
  layers: TileLayerData[];
  worldWidth: number;
  worldHeight: number;
  tileSize: number;
} {
  const normalizedXml = xmlString.replace(/\r\n/g, "\n");
  const parser = new DOMParser();
  const doc = parser.parseFromString(normalizedXml, "application/xml");

  const mapEl = doc.querySelector("map");
  const cols = Number(mapEl?.getAttribute("width") ?? 50);
  const rows = Number(mapEl?.getAttribute("height") ?? 30);
  const tileSize = Number(mapEl?.getAttribute("tilewidth") ?? 32);

  const worldWidth = Math.max(800, cols * tileSize);
  const worldHeight = Math.max(500, rows * tileSize);

  const tilesets: TilesetInfo[] = [];
  doc.querySelectorAll("tileset").forEach((tsEl) => {
    const firstGid = Number(tsEl.getAttribute("firstgid") ?? 1);
    const tsSource = tsEl.getAttribute("source") ?? "";

    let resolvedTsEl: Element = tsEl;
    if (tsSource) {
      const extXml = findExternalTilesetXml(tsSource);
      if (extXml) {
        const extDoc = parser.parseFromString(extXml, "application/xml");
        const externalRoot = extDoc.querySelector("tileset");
        if (externalRoot) {
          resolvedTsEl = externalRoot;
        }
      }
    }

    const tileWidth = Number(resolvedTsEl.getAttribute("tilewidth") ?? tileSize);
    const tileHeight = Number(resolvedTsEl.getAttribute("tileheight") ?? tileSize);
    const columns = Number(resolvedTsEl.getAttribute("columns") ?? 1);
    const imgSource = resolvedTsEl.querySelector("image")?.getAttribute("source") ?? "";
    const imageSrc = resolveTilesetImageSrc(imgSource);

    tilesets.push({
      firstGid,
      tileWidth,
      tileHeight,
      columns,
      imageSrc,
    });
  });
  tilesets.sort((a, b) => b.firstGid - a.firstGid);

  const layers: TileLayerData[] = [];
  doc.querySelectorAll("layer").forEach((layerEl) => {
    const name = layerEl.getAttribute("name") ?? "layer";
    const width = Number(layerEl.getAttribute("width") ?? cols);
    const height = Number(layerEl.getAttribute("height") ?? rows);
    const dataEl = layerEl.querySelector("data");
    const encoding = dataEl?.getAttribute("encoding");
    const compression = dataEl?.getAttribute("compression");
    const rawContent = dataEl?.textContent ?? "";

    if (!encoding || encoding === "csv") {
      layers.push({ name, width, height, gids: parseCsvGids(rawContent) });
      return;
    }

    if (encoding === "base64" && !compression) {
      try {
        layers.push({ name, width, height, gids: parseUncompressedBase64Gids(rawContent) });
      } catch {
        // Ignoré si le décodage échoue
      }
    }
  });

  const rects: CollisionRect[] = [];
  const doors: DoorZone[] = [];

  doc.querySelectorAll("objectgroup").forEach((groupEl) => {
    const gName = (groupEl.getAttribute("name") || "").trim().toLowerCase();
    const gType = (groupEl.getAttribute("type") || groupEl.getAttribute("class") || "")
      .trim()
      .toLowerCase();

    const isCollisionGroup =
      gName === "collisions" || gName === "collision" || gType === "collisions" || gType === "collision";
    const isDoorGroup =
      gName === "portes" || gName === "porte" || gName === "doors" || gName === "door";

    groupEl.querySelectorAll("object").forEach((objEl, idx) => {
      const bounds = getObjectBounds(objEl);
      if (!bounds) return;

      const oType = (objEl.getAttribute("type") || objEl.getAttribute("class") || "")
        .trim()
        .toLowerCase();

      if (isCollisionGroup || oType === "collisions" || oType === "collision") {
        rects.push(bounds);
      } else if (
        isDoorGroup ||
        oType === "portes" ||
        oType === "porte" ||
        oType === "doors" ||
        oType === "door"
      ) {
        const objId = objEl.getAttribute("id") ?? `${idx + 1}`;
        doors.push({
          id: `door-${objId}-${idx}`,
          name: objEl.getAttribute("name")?.trim() || `Porte #${objId}`,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          isOpen: false,
          alreadyOpened: false,
        });
      }
    });
  });

  if (doors.length === 0) {
    FALLBACK_DOORS.forEach((d, idx) => {
      doors.push({
        id: `fallback-${d.id}-${idx}`,
        name: `Porte #${d.id}`,
        x: d.x,
        y: d.y,
        width: d.w,
        height: d.h,
        isOpen: false,
        alreadyOpened: false,
      });
    });
  }

  return {
    rects,
    doors,
    tilesets,
    layers,
    worldWidth,
    worldHeight,
    tileSize,
  };
}

export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [score, setScore] = useState(0);
  const [openDoorsCount, setOpenDoorsCount] = useState(0);
  const [lastEventText, setLastEventText] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio(backgroundMusic);
    audio.loop = true;
    audio.volume = BASE_VOLUME;
    audio.playbackRate = BASE_PLAYBACK_RATE;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const {
      rects: collisionRects,
      doors,
      tilesets,
      layers,
      worldWidth,
      worldHeight,
      tileSize,
    } = parseTmxMap(mapTmxRaw);

    setOpenDoorsCount(doors.filter((d) => d.isOpen).length);

    for (const ts of tilesets) {
      if (!ts.imageSrc) continue;
      const img = new Image();
      img.src = ts.imageSrc;
      img.onload = () => {
        ts.image = img;
      };
    }

    const findTilesetForGid = (rawGid: number): { ts: TilesetInfo; localId: number } | null => {
      const gid = rawGid & 0x1fffffff;
      if (gid === 0) return null;

      for (const ts of tilesets) {
        if (gid >= ts.firstGid) {
          return { ts, localId: gid - ts.firstGid };
        }
      }
      return null;
    };

    const rawSpriteImg = new Image();
    rawSpriteImg.src = astronautSpritesheet;

    let processedSpriteCanvas: HTMLCanvasElement | null = null;
    let frameWidth = 32;
    let frameHeight = 32;
    const cols = 9;
    const rows = 4;

    rawSpriteImg.onload = () => {
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = rawSpriteImg.naturalWidth;
      tempCanvas.height = rawSpriteImg.naturalHeight;
      const tempCtx = tempCanvas.getContext("2d");
      if (!tempCtx) return;

      frameWidth = tempCanvas.width / cols;
      frameHeight = tempCanvas.height / rows;

      tempCtx.drawImage(rawSpriteImg, 0, 0);
      const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const isViolet = r > 170 && b > 170 && g < 100;
        if (isViolet) {
          data[i + 3] = 0;
        } else if (data[i + 3] > 0) {
          data[i + 3] = 255;
        }
      }

      tempCtx.putImageData(imgData, 0, 0);
      processedSpriteCanvas = tempCanvas;
    };

    const ANIMATION_SPEED = 0.12;
    const ZOOM = 1.75;
    const RENDER_SIZE = 44;
    const SHOW_COLLISION_DEBUG = false;

    let direction: Direction = "down";
    let frameIndex = 0;
    let animationTimer = 0;

    let invertControlsActive = false;
    let flipTopBottomActive = false;
    let flipLeftRightActive = false;
    let upsideDownPlayerActive = false;
    let moonwalkActive = false;

    const player = {
      x: 1.5 * tileSize,
      y: 1.5 * tileSize,
      size: 24,
      speed: 180,
    };

    const keys = new Set<string>();

    const rectsOverlap = (
      ax: number,
      ay: number,
      aw: number,
      ah: number,
      bx: number,
      by: number,
      bw: number,
      bh: number
    ) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

    const hitsCollision = (x: number, y: number, size: number) => {
      if (x < 0 || y < 0 || x + size > worldWidth || y + size > worldHeight) {
        return true;
      }

      for (const rect of collisionRects) {
        if (rectsOverlap(x, y, size, size, rect.x, rect.y, rect.width, rect.height)) {
          return true;
        }
      }

      for (const door of doors) {
        if (door.isOpen) continue;
        if (rectsOverlap(x, y, size, size, door.x, door.y, door.width, door.height)) {
          return true;
        }
      }

      return false;
    };

    const findNearbyDoor = (): DoorZone | null => {
      const margin = 28;
      let closest: DoorZone | null = null;
      let bestDist = Infinity;

      for (const door of doors) {
        const near = rectsOverlap(
          player.x - margin,
          player.y - margin,
          player.size + margin * 2,
          player.size + margin * 2,
          door.x,
          door.y,
          door.width,
          door.height
        );

        if (!near) continue;
        const cx = door.x + door.width / 2;
        const cy = door.y + door.height / 2;
        const dist = Math.hypot(cx - (player.x + player.size / 2), cy - (player.y + player.size / 2));
        if (dist < bestDist) {
          bestDist = dist;
          closest = door;
        }
      }

      return closest;
    };

    const teleportPlayerRandomly = () => {
      for (let attempt = 0; attempt < 80; attempt++) {
        const maxX = Math.max(0, worldWidth - player.size);
        const maxY = Math.max(0, worldHeight - player.size);
        const candidateX = Math.random() * maxX;
        const candidateY = Math.random() * maxY;
        if (!hitsCollision(candidateX, candidateY, player.size)) {
          player.x = candidateX;
          player.y = candidateY;
          return;
        }
      }
    };

    const resetAllDoorEffects = () => {
      invertControlsActive = false;
      flipTopBottomActive = false;
      flipLeftRightActive = false;
      upsideDownPlayerActive = false;
      moonwalkActive = false;

      if (audioRef.current) {
        audioRef.current.volume = BASE_VOLUME;
        audioRef.current.playbackRate = BASE_PLAYBACK_RATE;
      }
    };

    const applySoundVariation = () => {
      const audio = audioRef.current;
      if (!audio) return;
      const volumes = [0.08, 0.25, 0.55];
      const rates = [0.85, 1.0, 1.2];
      audio.volume = volumes[Math.floor(Math.random() * volumes.length)];
      audio.playbackRate = rates[Math.floor(Math.random() * rates.length)];
    };

    const openDoorOnceAndTriggerEffect = (door: DoorZone) => {
      if (door.alreadyOpened) {
        setLastEventText(`${door.name} est déjà ouverte`);
        return;
      }

      door.isOpen = true;
      door.alreadyOpened = true;
      setOpenDoorsCount(doors.filter((d) => d.isOpen).length);

      resetAllDoorEffects();
      setScore((prev) => prev + 1);

      const outcome = drawRandomDoorOutcome();

      switch (outcome.effect) {
        case "invert_controls":
          invertControlsActive = true;
          break;
        case "flip_top_bottom":
          flipTopBottomActive = true;
          break;
        case "flip_left_right":
          flipLeftRightActive = true;
          break;
        case "sound_variation":
          applySoundVariation();
          break;
        case "teleport":
          teleportPlayerRandomly();
          break;
        case "lose_points":
          setScore((prev) => prev + (outcome.pointDelta ?? -1));
          break;
        case "upside_down_player":
          upsideDownPlayerActive = true;
          break;
        case "moonwalk":
          moonwalkActive = true;
          break;
        case "none":
          break;
      }

      setLastEventText(`${door.name} ouverte → +1 pt • ${outcome.label}`);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }

      const key = e.key.toLowerCase();
      keys.add(key);

      if (key === "e") {
        const nearbyDoor = findNearbyDoor();
        if (nearbyDoor) {
          openDoorOnceAndTriggerEffect(nearbyDoor);
        } else {
          setLastEventText("Aucune porte à proximité (appuie sur E près d'une porte)");
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const getRowForDirection = (dir: Direction): number => {
      return DIRECTION_ROW_INDEX[dir];
    };

    let lastTime = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let dx = 0;
      let dy = 0;

      if (keys.has("arrowleft") || keys.has("q") || keys.has("a")) dx -= 1;
      if (keys.has("arrowright") || keys.has("d")) dx += 1;
      if (keys.has("arrowup") || keys.has("z") || keys.has("w")) dy -= 1;
      if (keys.has("arrowdown") || keys.has("s")) dy += 1;

      if (invertControlsActive) {
        dx = -dx;
      }

      const isMoving = dx !== 0 || dy !== 0;

      if (isMoving) {
        if (!moonwalkActive) {
          if (Math.abs(dx) >= Math.abs(dy)) {
            direction = dx < 0 ? "left" : "right";
          } else {
            direction = dy < 0 ? "up" : "down";
          }
        }

        const len = Math.hypot(dx, dy);
        const stepX = (dx / len) * player.speed * dt;
        const stepY = (dy / len) * player.speed * dt;

        if (!hitsCollision(player.x + stepX, player.y, player.size)) {
          player.x += stepX;
        }
        if (!hitsCollision(player.x, player.y + stepY, player.size)) {
          player.y += stepY;
        }

        animationTimer += dt;
        if (animationTimer >= ANIMATION_SPEED) {
          animationTimer = 0;
          frameIndex = moonwalkActive
            ? (frameIndex - 1 + cols) % cols
            : (frameIndex + 1) % cols;
        }
      } else {
        frameIndex = 0;
        animationTimer = 0;
      }

      const viewWidth = canvas.width / ZOOM;
      const viewHeight = canvas.height / ZOOM;
      const maxCamX = Math.max(0, worldWidth - viewWidth);
      const maxCamY = Math.max(0, worldHeight - viewHeight);
      const camX = Math.max(0, Math.min(maxCamX, player.x + player.size / 2 - viewWidth / 2));
      const camY = Math.max(0, Math.min(maxCamY, player.y + player.size / 2 - viewHeight / 2));

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      const scaleX = flipLeftRightActive ? -ZOOM : ZOOM;
      const scaleY = flipTopBottomActive ? -ZOOM : ZOOM;
      const translateX = flipLeftRightActive ? canvas.width : 0;
      const translateY = flipTopBottomActive ? canvas.height : 0;
      ctx.translate(translateX, translateY);
      ctx.scale(scaleX, scaleY);
      ctx.imageSmoothingEnabled = false;

      for (const layer of layers) {
        if (layer.name.toLowerCase() === "collisions") continue;

        for (let row = 0; row < layer.height; row++) {
          for (let col = 0; col < layer.width; col++) {
            const rawGid = layer.gids[row * layer.width + col] ?? 0;
            const found = findTilesetForGid(rawGid);
            if (!found) continue;

            const tilesetImage = found.ts.image;
            if (!tilesetImage) continue;

            const { ts, localId } = found;
            const safeCols = Math.max(1, ts.columns);
            const sx = (localId % safeCols) * ts.tileWidth;
            const sy = Math.floor(localId / safeCols) * ts.tileHeight;

            const dxWorld = col * tileSize - camX;
            const dyWorld = row * tileSize - camY + (tileSize - ts.tileHeight);

            ctx.drawImage(
              tilesetImage,
              sx,
              sy,
              ts.tileWidth,
              ts.tileHeight,
              dxWorld,
              dyWorld,
              ts.tileWidth,
              ts.tileHeight
            );
          }
        }
      }

      for (const door of doors) {
        const dx = door.x - camX;
        const dy = door.y - camY;
        const cx = dx + door.width / 2;
        const cy = dy + door.height / 2;

        ctx.strokeStyle = door.isOpen ? "rgba(74, 222, 128, 0.35)" : "rgba(248, 113, 113, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(dx + 1, dy + 1, Math.max(0, door.width - 2), Math.max(0, door.height - 2));

        ctx.fillStyle = door.isOpen ? "rgba(74, 222, 128, 0.65)" : "rgba(248, 113, 113, 0.75)";
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (SHOW_COLLISION_DEBUG) {
        for (const rect of collisionRects) {
          ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
          ctx.fillRect(rect.x - camX, rect.y - camY, rect.width, rect.height);

          ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
          ctx.lineWidth = 1;
          ctx.strokeRect(rect.x - camX, rect.y - camY, rect.width, rect.height);
        }
      }

      const drawX = player.x - (RENDER_SIZE - player.size) / 2 - camX;
      const drawY = player.y - (RENDER_SIZE - player.size) / 2 - camY;

      if (processedSpriteCanvas) {
        const rowOnSpritesheet = getRowForDirection(direction);

        ctx.save();
        if (upsideDownPlayerActive) {
          ctx.translate(drawX + RENDER_SIZE / 2, drawY + RENDER_SIZE / 2);
          ctx.rotate(Math.PI);
          ctx.drawImage(
            processedSpriteCanvas,
            frameIndex * frameWidth,
            rowOnSpritesheet * frameHeight,
            frameWidth,
            frameHeight,
            -RENDER_SIZE / 2,
            -RENDER_SIZE / 2,
            RENDER_SIZE,
            RENDER_SIZE
          );
        } else {
          ctx.drawImage(
            processedSpriteCanvas,
            frameIndex * frameWidth,
            rowOnSpritesheet * frameHeight,
            frameWidth,
            frameHeight,
            drawX,
            drawY,
            RENDER_SIZE,
            RENDER_SIZE
          );
        }
        ctx.restore();
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(player.x - camX, player.y - camY, player.size, player.size);
      }

      const nearby = findNearbyDoor();
      if (nearby && !nearby.alreadyOpened) {
        const promptX = nearby.x + nearby.width / 2 - camX;
        const promptY = nearby.y - 6 - camY;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(promptX - 9, promptY - 11, 18, 13);
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("E", promptX, promptY - 1);
        ctx.textAlign = "start";
      }

      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return (
    <main>
      <h1 style={{ textAlign: "center" }}>Musée du Futur</h1>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px",
          marginBottom: "12px",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => {
            if (audioRef.current && audioRef.current.paused) {
              audioRef.current.play().catch(() => {});
            }
            setIsMuted((prev) => !prev);
          }}
        >
          {isMuted ? "🔇 Musique coupée" : "🔊 Musique active"}
        </button>
        <span>Portes ouvertes : {openDoorsCount}</span>
        <span>Score : {score}</span>
        {lastEventText && <span>• {lastEventText}</span>}
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        style={{
          width: "100%",
          maxWidth: "800px",
          aspectRatio: "800 / 500",
          border: "2px solid #38bdf8",
          backgroundColor: "#0f172a",
          display: "block",
          margin: "0 auto",
        }}
      />
    </main>
  );
}

export default GamePage;