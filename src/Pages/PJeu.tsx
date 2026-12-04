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

function isCollisionObject(objEl: Element): boolean {
  let parent: Element | null = objEl.parentElement;
  while (parent) {
    if (parent.tagName.toLowerCase() === "objectgroup") {
      const gName = (parent.getAttribute("name") || "").trim().toLowerCase();
      const gType = (parent.getAttribute("type") || parent.getAttribute("class") || "")
        .trim()
        .toLowerCase();
      if (gName === "collisions" || gName === "collision" || gType === "collisions" || gType === "collision") {
        return true;
      }
    }
    parent = parent.parentElement;
  }

  const oType = (objEl.getAttribute("type") || objEl.getAttribute("class") || "").trim().toLowerCase();
  return oType === "collisions" || oType === "collision";
}

function isDoorObject(objEl: Element): boolean {
  let parent: Element | null = objEl.parentElement;
  while (parent) {
    if (parent.tagName.toLowerCase() === "objectgroup") {
      const gName = (parent.getAttribute("name") || "").trim().toLowerCase();
      const gType = (parent.getAttribute("type") || parent.getAttribute("class") || "")
        .trim()
        .toLowerCase();
      if (gName === "portes" || gName === "porte" || gName === "doors" || gName === "door") {
        return true;
      }
      if (gType === "portes" || gType === "porte" || gType === "doors" || gType === "door") {
        return true;
      }
    }
    parent = parent.parentElement;
  }

  const oType = (objEl.getAttribute("type") || objEl.getAttribute("class") || "").trim().toLowerCase();
  return oType === "portes" || oType === "porte" || oType === "doors" || oType === "door";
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
    .trim()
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

  const width = Math.max(16, maxX - minX);
  const height = Math.max(16, maxY - minY);

  return { x: minX, y: minY, width, height };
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
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, "application/xml");

  const mapEl = doc.querySelector("map");
  const cols = Number(mapEl?.getAttribute("width") ?? 28);
  const rows = Number(mapEl?.getAttribute("height") ?? 18);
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

  doc.querySelectorAll("object").forEach((objEl, idx) => {
    const bounds = getObjectBounds(objEl);
    if (!bounds) return;

    if (isCollisionObject(objEl)) {
      rects.push(bounds);
    } else if (isDoorObject(objEl)) {
      const objId = objEl.getAttribute("id") ?? `${idx + 1}`;
      doors.push({
        id: `door-${objId}-${idx}`,
        name: objEl.getAttribute("name")?.trim() || `Porte #${objId}`,
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        isOpen: false,
      });
    }
  });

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
  const [doorCount, setDoorCount] = useState(0);
  const [lastEventText, setLastEventText] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio(backgroundMusic);
    audio.loop = true;
    audio.volume = 0.25;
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

    setDoorCount(doors.length);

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

    const hitsCollision = (x: number, y: number, size: number) => {
      if (x < 0 || y < 0 || x + size > worldWidth || y + size > worldHeight) {
        return true;
      }

      for (const rect of collisionRects) {
        const overlaps =
          x < rect.x + rect.width &&
          x + size > rect.x &&
          y < rect.y + rect.height &&
          y + size > rect.y;

        if (overlaps) {
          return true;
        }
      }

      for (const door of doors) {
        if (door.isOpen) continue;
        const overlaps =
          x < door.x + door.width &&
          x + size > door.x &&
          y < door.y + door.height &&
          y + size > door.y;

        if (overlaps) {
          return true;
        }
      }

      return false;
    };

    const findNearbyDoor = (): DoorZone | null => {
      const margin = 24;
      const px1 = player.x - margin;
      const py1 = player.y - margin;
      const px2 = player.x + player.size + margin;
      const py2 = player.y + player.size + margin;

      let closest: DoorZone | null = null;
      let bestDist = Infinity;

      for (const door of doors) {
        const overlaps =
          px1 < door.x + door.width &&
          px2 > door.x &&
          py1 < door.y + door.height &&
          py2 > door.y;

        if (!overlaps) continue;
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

    const applySoundVariation = () => {
      const audio = audioRef.current;
      if (!audio) return;
      const volumes = [0.08, 0.25, 0.55];
      const rates = [0.85, 1.0, 1.2];
      audio.volume = volumes[Math.floor(Math.random() * volumes.length)];
      audio.playbackRate = rates[Math.floor(Math.random() * rates.length)];
    };

    const toggleDoorAndTriggerEffect = (door: DoorZone) => {
      door.isOpen = !door.isOpen;
      const stateLabel = door.isOpen ? "ouverte" : "fermée";

      const outcome = drawRandomDoorOutcome();

      switch (outcome.effect) {
        case "invert_controls":
          invertControlsActive = !invertControlsActive;
          break;
        case "flip_top_bottom":
          flipTopBottomActive = !flipTopBottomActive;
          break;
        case "flip_left_right":
          flipLeftRightActive = !flipLeftRightActive;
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
          upsideDownPlayerActive = !upsideDownPlayerActive;
          break;
        case "moonwalk":
          moonwalkActive = !moonwalkActive;
          break;
        case "none":
          break;
      }

      setLastEventText(`${door.name} (${stateLabel}) → ${outcome.label}`);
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
          toggleDoorAndTriggerEffect(nearbyDoor);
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
        ctx.fillStyle = door.isOpen ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.65)";
        ctx.fillRect(dx, dy, door.width, door.height);
        ctx.strokeStyle = door.isOpen ? "#22c55e" : "#fca5a5";
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, dy, door.width, door.height);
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
      if (nearby) {
        const promptX = nearby.x + nearby.width / 2 - camX;
        const promptY = nearby.y - 6 - camY;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(promptX - 10, promptY - 12, 20, 14);
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 11px sans-serif";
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
        <span>Portes : {doorCount}</span>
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
          backgroundColor: "#0B162C",
          display: "block",
          margin: "0 auto",
        }}
      />
    </main>
  );
}

export default GamePage;