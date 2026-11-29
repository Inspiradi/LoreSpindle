import { useState, useMemo, useRef, useCallback } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  RotateCcw,
  Upload,
  X,
  Link2,
  ExternalLink,
  Move,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import type {
  Character,
  NodePosition,
  Relationship,
  RelationshipStanding,
  RelationshipType,
  Story,
  StyleTemplate,
} from '../../types/story';
import {
  compressPortraitFile,
  MAX_PORTRAIT_LABEL,
} from '../../utils/storage';

interface RelationshipsTabProps {
  story: Story;
  template: StyleTemplate;
  onAddRelationship: (defaultSourceId?: string) => void;
  onEditRelationship: (rel: Relationship) => void;
  onDeleteRelationship: (relId: string) => void;
  onUpdateCharacter: (character: Character) => void;
  onUpdateNodePosition: (characterId: string, pos: NodePosition) => void;
  onResetNodePositions: () => void;
  onJumpToCharacter: (characterId: string) => void;
}

interface WaterRipple {
  id: number;
  x: number;
  y: number;
}

interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

const RELATIONSHIP_TYPES: Array<'All' | RelationshipType> = [
  'All',
  'Ally',
  'Rival',
  'Master & Disciple',
  'Romantic',
  'Family',
  'Nemesis',
  'Faction Tie',
  'Secret Bond',
];

const STANDING_STROKE: Record<
  RelationshipStanding,
  { color: string; dash?: string; textClass: string }
> = {
  Trusted: {
    color: '#0D9488',
    textClass: 'text-emerald-700 dark:text-emerald-400',
  },
  Complicated: {
    color: '#D97706',
    dash: '6 4',
    textClass: 'text-amber-700 dark:text-amber-400',
  },
  Hostile: {
    color: '#E11D48',
    textClass: 'text-rose-700 dark:text-rose-400',
  },
  Hidden: {
    color: '#6366F1',
    dash: '3 4',
    textClass: 'text-indigo-700 dark:text-indigo-400',
  },
  Broken: {
    color: '#78716C',
    dash: '2 4',
    textClass: 'text-stone-600 dark:text-zinc-400',
  },
};

const CANVAS_W = 840;
const CANVAS_H = 460;
const NODE_RADIUS = 32;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.4;

export function RelationshipsTab({
  story,
  template,
  onAddRelationship,
  onEditRelationship,
  onDeleteRelationship,
  onUpdateCharacter,
  onUpdateNodePosition,
  onResetNodePositions,
  onJumpToCharacter,
}: RelationshipsTabProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | RelationshipType>('All');
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [search, setSearch] = useState('');

  // Interactive viewport state (pan + zoom works smoothly on mobile touch & desktop)
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [viewport, setViewport] = useState<CanvasViewport>({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);

  // Active pointers map for pan + 2-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panMetaRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startViewX: number;
    startViewY: number;
    scaleX: number;
    scaleY: number;
    moved: boolean;
  } | null>(null);
  const pinchMetaRef = useRef<{
    initialDist: number;
    initialZoom: number;
    anchorSvgX: number;
    anchorSvgY: number;
    startViewX: number;
    startViewY: number;
  } | null>(null);

  // Bubble dragging state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<NodePosition | null>(null);
  const dragMetaRef = useRef<{
    id: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  } | null>(null);
  const lastTapRef = useRef<{ id: string; time: number }>({ id: '', time: 0 });

  // Calm still-water drop ripples (triggered once when first selecting a character bubble)
  const [ripples, setRipples] = useState<WaterRipple[]>([]);
  const rippleSeqRef = useRef(0);

  // Quick Bubble Editor Modal state
  const [editingBubbleChar, setEditingBubbleChar] = useState<Character | null>(null);
  const [bubbleName, setBubbleName] = useState('');
  const [bubbleAlias, setBubbleAlias] = useState('');
  const [bubbleStatus, setBubbleStatus] = useState('');
  const [bubbleLocation, setBubbleLocation] = useState('');
  const [bubbleNotes, setBubbleNotes] = useState('');
  const [bubbleAvatar, setBubbleAvatar] = useState('');
  const [portraitError, setPortraitError] = useState('');
  const portraitInputRef = useRef<HTMLInputElement | null>(null);

  const triggerWaterRipple = useCallback((x: number, y: number) => {
    const id = ++rippleSeqRef.current;
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 2200);
  }, []);

  const openBubbleEditor = useCallback((ch: Character) => {
    setEditingBubbleChar(ch);
    setBubbleName(ch.name);
    setBubbleAlias(ch.alias);
    setBubbleStatus(ch.presentStatus);
    setBubbleLocation(ch.currentLocation);
    setBubbleNotes(ch.notes);
    setBubbleAvatar(ch.avatarUrl ?? '');
    setPortraitError('');
  }, []);

  const charMap = useMemo(
    () => new Map(story.characters.map((c) => [c.id, c])),
    [story.characters]
  );

  const filteredRelationships = useMemo(() => {
    const q = search.trim().toLowerCase();
    return story.relationships.filter((rel) => {
      if (typeFilter !== 'All' && rel.type !== typeFilter) return false;
      if (
        isolateSelected &&
        selectedCharId &&
        rel.sourceId !== selectedCharId &&
        rel.targetId !== selectedCharId
      ) {
        return false;
      }
      if (!q) return true;
      const srcName = charMap.get(rel.sourceId)?.name.toLowerCase() ?? '';
      const tgtName = charMap.get(rel.targetId)?.name.toLowerCase() ?? '';
      return (
        srcName.includes(q) ||
        tgtName.includes(q) ||
        rel.type.toLowerCase().includes(q) ||
        rel.standing.toLowerCase().includes(q) ||
        rel.description.toLowerCase().includes(q)
      );
    });
  }, [story.relationships, typeFilter, isolateSelected, selectedCharId, search, charMap]);

  // Compute node positions combining saved custom coordinates + live drag override + radial defaults
  const graphNodes = useMemo(() => {
    const chars = story.characters;
    const saved = story.relationshipPositions ?? {};
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    const rx = chars.length <= 2 ? 175 : 275;
    const ry = chars.length <= 2 ? 0 : 148;

    return chars.map((ch, idx) => {
      const angle = (idx / Math.max(chars.length, 1)) * Math.PI * 2 - Math.PI / 2;
      const defaultPos = {
        x: Math.round(cx + Math.cos(angle) * rx),
        y: Math.round(cy + Math.sin(angle) * ry),
      };
      const basePos = saved[ch.id] ?? defaultPos;
      const pos = draggingId === ch.id && dragPos ? dragPos : basePos;

      return {
        character: ch,
        x: pos.x,
        y: pos.y,
      };
    });
  }, [story.characters, story.relationshipPositions, draggingId, dragPos]);

  const nodeLookup = useMemo(
    () => new Map(graphNodes.map((n) => [n.character.id, n])),
    [graphNodes]
  );

  // Convert client pointer position to exact SVG world coordinates via CTM inverse
  const clientToSvgPoint = useCallback(
    (clientX: number, clientY: number): NodePosition => {
      const svg = svgRef.current;
      if (!svg) return { x: CANVAS_W / 2, y: CANVAS_H / 2 };
      const ctm = svg.getScreenCTM();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const transformed = pt.matrixTransform(ctm.inverse());
        return {
          x: Math.round(transformed.x),
          y: Math.round(transformed.y),
        };
      }
      const rect = svg.getBoundingClientRect();
      const vbW = CANVAS_W / viewport.zoom;
      const vbH = CANVAS_H / viewport.zoom;
      return {
        x: Math.round(viewport.x + ((clientX - rect.left) / Math.max(rect.width, 1)) * vbW),
        y: Math.round(viewport.y + ((clientY - rect.top) / Math.max(rect.height, 1)) * vbH),
      };
    },
    [viewport.x, viewport.y, viewport.zoom]
  );

  const zoomAtCenter = useCallback((factor: number) => {
    setViewport((prev) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prev.zoom * factor).toFixed(2))));
      const prevW = CANVAS_W / prev.zoom;
      const prevH = CANVAS_H / prev.zoom;
      const nextW = CANVAS_W / nextZoom;
      const nextH = CANVAS_H / nextZoom;
      const centerX = prev.x + prevW / 2;
      const centerY = prev.y + prevH / 2;
      return {
        zoom: nextZoom,
        x: Math.round(centerX - nextW / 2),
        y: Math.round(centerY - nextH / 2),
      };
    });
  }, []);

  const handleFitView = useCallback(() => {
    if (graphNodes.length === 0) {
      setViewport({ x: 0, y: 0, zoom: 1 });
      return;
    }
    const xs = graphNodes.map((n) => n.x);
    const ys = graphNodes.map((n) => n.y);
    const padX = 115;
    const padY = 95;
    const minX = Math.min(...xs) - padX;
    const maxX = Math.max(...xs) + padX;
    const minY = Math.min(...ys) - padY;
    const maxY = Math.max(...ys) + padY;
    const contentW = Math.max(260, maxX - minX);
    const contentH = Math.max(200, maxY - minY);
    const nextZoom = Math.max(
      MIN_ZOOM,
      Math.min(1.35, Math.min(CANVAS_W / contentW, CANVAS_H / contentH))
    );
    const vbW = CANVAS_W / nextZoom;
    const vbH = CANVAS_H / nextZoom;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setViewport({
      zoom: Number(nextZoom.toFixed(2)),
      x: Math.round(cx - vbW / 2),
      y: Math.round(cy - vbH / 2),
    });
  }, [graphNodes]);

  // Background pan & 2-finger pinch zoom handlers
  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragMetaRef.current) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midClientX = (pts[0].x + pts[1].x) / 2;
      const midClientY = (pts[0].y + pts[1].y) / 2;
      const anchor = clientToSvgPoint(midClientX, midClientY);
      panMetaRef.current = null;
      pinchMetaRef.current = {
        initialDist: Math.max(dist, 1),
        initialZoom: viewport.zoom,
        anchorSvgX: anchor.x,
        anchorSvgY: anchor.y,
        startViewX: viewport.x,
        startViewY: viewport.y,
      };
      setIsPanning(true);
      return;
    }

    if (pointersRef.current.size === 1) {
      const svg = svgRef.current;
      const ctm = svg?.getScreenCTM();
      const rect = svg?.getBoundingClientRect();
      const scaleX = ctm?.a || (rect ? rect.width / (CANVAS_W / viewport.zoom) : 1);
      const scaleY = ctm?.d || (rect ? rect.height / (CANVAS_H / viewport.zoom) : 1);

      panMetaRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startViewX: viewport.x,
        startViewY: viewport.y,
        scaleX: Math.max(scaleX, 0.1),
        scaleY: Math.max(scaleY, 0.1),
        moved: false,
      };
      setIsPanning(true);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragMetaRef.current) return;
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchMetaRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / pinchMetaRef.current.initialDist;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((pinchMetaRef.current.initialZoom * ratio).toFixed(2)))
      );
      const { anchorSvgX, anchorSvgY, startViewX, startViewY, initialZoom } =
        pinchMetaRef.current;
      const scaleRatio = initialZoom / nextZoom;
      setViewport({
        zoom: nextZoom,
        x: Math.round(anchorSvgX - (anchorSvgX - startViewX) * scaleRatio),
        y: Math.round(anchorSvgY - (anchorSvgY - startViewY) * scaleRatio),
      });
      return;
    }

    const pan = panMetaRef.current;
    if (!pan || pan.pointerId !== e.pointerId) return;

    const dx = e.clientX - pan.startClientX;
    const dy = e.clientY - pan.startClientY;
    if (!pan.moved && Math.hypot(dx, dy) > 4) {
      pan.moved = true;
    }
    if (pan.moved) {
      setViewport((prev) => ({
        ...prev,
        x: Math.round(pan.startViewX - dx / pan.scaleX),
        y: Math.round(pan.startViewY - dy / pan.scaleY),
      }));
    }
  };

  const handleCanvasPointerUpOrCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const pan = panMetaRef.current;
    const wasTap = pan && pan.pointerId === e.pointerId && !pan.moved && !pinchMetaRef.current;
    if (wasTap) {
      setSelectedCharId(null);
      setIsolateSelected(false);
    }

    if (pointersRef.current.size < 2) {
      pinchMetaRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      panMetaRef.current = null;
      setIsPanning(false);
    }
  };

  // Bubble pointer drag handlers (with smooth offset + mobile pointerCancel safety)
  const handleNodePointerDown = (
    e: React.PointerEvent<SVGGElement>,
    ch: Character,
    currentX: number,
    currentY: number
  ) => {
    e.stopPropagation();
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    // Trigger calm still-water ripples ONLY when first selecting this character
    if (selectedCharId !== ch.id) {
      triggerWaterRipple(currentX, currentY);
    }
    setSelectedCharId(ch.id);

    const svgPt = clientToSvgPoint(e.clientX, e.clientY);
    dragMetaRef.current = {
      id: ch.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: currentX - svgPt.x,
      offsetY: currentY - svgPt.y,
      moved: false,
    };
    setDraggingId(ch.id);
    setDragPos({ x: currentX, y: currentY });
  };

  const handleNodePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId || draggingId !== meta.id) return;

    const dx = e.clientX - meta.startClientX;
    const dy = e.clientY - meta.startClientY;
    if (!meta.moved && Math.hypot(dx, dy) > 5) {
      meta.moved = true;
    }

    if (meta.moved) {
      const svgPt = clientToSvgPoint(e.clientX, e.clientY);
      const nextX = Math.max(-360, Math.min(CANVAS_W + 360, Math.round(svgPt.x + meta.offsetX)));
      const nextY = Math.max(-220, Math.min(CANVAS_H + 220, Math.round(svgPt.y + meta.offsetY)));
      setDragPos({ x: nextX, y: nextY });
    }
  };

  const finishNodeDrag = (
    e: React.PointerEvent<SVGGElement>,
    ch: Character,
    cancelled = false
  ) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.id !== ch.id || meta.pointerId !== e.pointerId) return;

    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (!cancelled) {
      if (meta.moved && dragPos) {
        onUpdateNodePosition(ch.id, dragPos);
      } else {
        // Detect double-click / double-tap for both mouse and mobile touch
        const now = Date.now();
        if (lastTapRef.current.id === ch.id && now - lastTapRef.current.time < 380) {
          openBubbleEditor(ch);
          lastTapRef.current = { id: '', time: 0 };
        } else {
          lastTapRef.current = { id: ch.id, time: now };
        }
      }
    }

    dragMetaRef.current = null;
    setDraggingId(null);
    setDragPos(null);
  };

  const handleBubblePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPortraitError('');
    try {
      const dataUrl = await compressPortraitFile(file);
      setBubbleAvatar(dataUrl);
    } catch (err) {
      setPortraitError(
        err instanceof Error
          ? err.message
          : `Portrait could not be processed. Keep images under ${MAX_PORTRAIT_LABEL}.`
      );
    } finally {
      if (portraitInputRef.current) portraitInputRef.current.value = '';
    }
  };

  const handleSaveBubbleEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBubbleChar) return;
    const trimmedName = bubbleName.trim();
    if (!trimmedName) return;

    onUpdateCharacter({
      ...editingBubbleChar,
      name: trimmedName,
      alias: bubbleAlias.trim(),
      presentStatus: bubbleStatus.trim() || editingBubbleChar.presentStatus,
      currentLocation: bubbleLocation.trim(),
      notes: bubbleNotes.trim(),
      avatarUrl: bubbleAvatar || undefined,
    });
    setEditingBubbleChar(null);
  };

  const selectedCharacter = selectedCharId ? charMap.get(selectedCharId) ?? null : null;
  const canCreate = story.characters.length >= 2;
  const hasCustomLayout = Object.keys(story.relationshipPositions ?? {}).length > 0;
  const isViewportMoved = viewport.x !== 0 || viewport.y !== 0 || viewport.zoom !== 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
            Relationship Web & Dynamics
          </h1>
          <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
            Drag character bubbles anywhere, drag empty space to pan, and pinch or use zoom controls to navigate on any screen.
          </p>
        </div>
        <button
          type="button"
          disabled={!canCreate}
          onClick={() => onAddRelationship(selectedCharId ?? undefined)}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${template.palette.buttonBgClass}`}
        >
          <Plus className="w-4 h-4" />
          Add Relationship
        </button>
      </div>

      {/* Interactive Draggable & Pannable Constellation Canvas */}
      {story.characters.length >= 1 ? (
        <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-xs overflow-hidden">
          {/* Canvas Top Toolbar with Mobile-Friendly Zoom & Fit Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-stone-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-800 dark:text-zinc-200">
                <Move className="w-3.5 h-3.5" />
                Drag bubble to move · Drag canvas to pan
              </span>
              <span className="hidden xl:inline text-stone-300 dark:text-zinc-700">|</span>
              <div className="hidden xl:flex items-center gap-3">
                {(['Trusted', 'Complicated', 'Hostile', 'Hidden', 'Broken'] as RelationshipStanding[]).map(
                  (st) => (
                    <span key={st} className="inline-flex items-center gap-1.5">
                      <span
                        className="w-3.5 h-0.5 inline-block"
                        style={{ backgroundColor: STANDING_STROKE[st].color }}
                        aria-hidden="true"
                      />
                      <span>{st}</span>
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden">
                <button
                  type="button"
                  onClick={() => zoomAtCenter(0.84)}
                  aria-label="Zoom out canvas"
                  className="p-1.5 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono tabular-nums text-[11px] text-stone-700 dark:text-zinc-300 select-none">
                  {Math.round(viewport.zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => zoomAtCenter(1.18)}
                  aria-label="Zoom in canvas"
                  className="p-1.5 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleFitView}
                title="Center and fit all character bubbles in view"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="w-3 h-3" />
                Fit
              </button>

              {(hasCustomLayout || isViewportMoved) && (
                <button
                  type="button"
                  onClick={() => {
                    onResetNodePositions();
                    setViewport({ x: 0, y: 0, zoom: 1 });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Selected Bubble Action Strip */}
          {selectedCharacter && (
            <div className="px-4 sm:px-6 py-2.5 border-b border-stone-200/80 dark:border-zinc-800 bg-stone-50/40 dark:bg-zinc-900/30 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: template.palette.swatchHex }}
                  aria-hidden="true"
                />
                <span className="font-semibold text-stone-900 dark:text-zinc-100 truncate">
                  {selectedCharacter.name}
                </span>
                <span className="text-stone-400 dark:text-zinc-500">·</span>
                <span className="text-stone-600 dark:text-zinc-400 truncate">
                  {selectedCharacter.presentStatus}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openBubbleEditor(selectedCharacter)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${template.palette.buttonBgClass}`}
                >
                  <Edit3 className="w-3 h-3" />
                  Edit Bubble & Portrait
                </button>
                {canCreate && (
                  <button
                    type="button"
                    onClick={() => onAddRelationship(selectedCharacter.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Link2 className="w-3 h-3" />
                    Link Character
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsolateSelected((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-md border cursor-pointer ${
                    isolateSelected
                      ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                      : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {isolateSelected ? 'Showing Only Links' : 'Isolate Links'}
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToCharacter(selectedCharacter.id)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  Full Sheet
                </button>
              </div>
            </div>
          )}

          {/* Full-Width Pannable & Zoomable SVG Canvas (No Horizontal Scrollbar Trap) */}
          <div className="p-2 sm:p-4">
            <svg
              ref={svgRef}
              viewBox={`${viewport.x} ${viewport.y} ${CANVAS_W / viewport.zoom} ${CANVAS_H / viewport.zoom}`}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUpOrCancel}
              onPointerCancel={handleCanvasPointerUpOrCancel}
              className={`w-full h-[380px] sm:h-[460px] select-none touch-none rounded-lg ${
                isPanning ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              role="img"
              aria-label="Interactive draggable and pannable character relationship canvas"
            >
              <defs>
                {/* Story-themed Polka-Dot Canvas Pattern */}
                <pattern
                  id={`polka-bg-${story.id}`}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="1.35"
                    fill={template.palette.swatchHex}
                    opacity="0.16"
                  />
                </pattern>

                <marker
                  id="rel-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="currentColor" />
                </marker>

                {/* Circular clipPath for every character portrait bubble */}
                {graphNodes.map(({ character }) => (
                  <clipPath key={`clip-${character.id}`} id={`avatar-clip-${character.id}`}>
                    <circle cx="0" cy="0" r={NODE_RADIUS - 3} />
                  </clipPath>
                ))}
              </defs>

              {/* Seamless infinite-feel Polka-dot canvas backdrop */}
              <rect
                x={-1600}
                y={-1200}
                width={4200}
                height={3200}
                fill={`url(#polka-bg-${story.id})`}
              />

              {/* Calm Still-Water Concentric Drop Ripples (triggered once on initial selection) */}
              {ripples.map((ripple) => (
                <g
                  key={ripple.id}
                  transform={`translate(${ripple.x}, ${ripple.y})`}
                  className="pointer-events-none"
                >
                  <circle
                    cx="0"
                    cy="0"
                    r={NODE_RADIUS}
                    fill="none"
                    stroke={template.palette.swatchHex}
                    strokeWidth="2.1"
                    className="animate-water-ripple-1"
                    style={{ transformOrigin: '0px 0px' }}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={NODE_RADIUS}
                    fill="none"
                    stroke={template.palette.darkSwatchHex}
                    strokeWidth="1.4"
                    className="animate-water-ripple-2"
                    style={{ transformOrigin: '0px 0px' }}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={NODE_RADIUS}
                    fill="none"
                    stroke={template.palette.swatchHex}
                    strokeWidth="0.9"
                    className="animate-water-ripple-3"
                    style={{ transformOrigin: '0px 0px' }}
                  />
                </g>
              ))}

              {/* Connecting Relationship Lines */}
              {filteredRelationships.map((rel) => {
                const src = nodeLookup.get(rel.sourceId);
                const tgt = nodeLookup.get(rel.targetId);
                if (!src || !tgt) return null;

                const style = STANDING_STROKE[rel.standing] ?? STANDING_STROKE.Trusted;
                const midX = (src.x + tgt.x) / 2;
                const midY = (src.y + tgt.y) / 2;

                return (
                  <g
                    key={rel.id}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditRelationship(rel);
                    }}
                    className="cursor-pointer group"
                  >
                    {/* Generous invisible hit stroke for easy mobile tapping */}
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={tgt.x}
                      y2={tgt.y}
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={tgt.x}
                      y2={tgt.y}
                      stroke={style.color}
                      strokeWidth={2.4}
                      strokeDasharray={style.dash}
                      strokeOpacity={0.82}
                      markerEnd={rel.directional ? 'url(#rel-arrow)' : undefined}
                    />
                    <rect
                      x={midX - 48}
                      y={midY - 11}
                      width={96}
                      height={22}
                      rx={5}
                      className="fill-white dark:fill-[#13161D] stroke-stone-200 dark:stroke-zinc-700"
                      strokeWidth={1}
                    />
                    <text
                      x={midX}
                      y={midY + 3.5}
                      textAnchor="middle"
                      className="fill-stone-800 dark:fill-zinc-200 text-[10px] font-medium"
                    >
                      {rel.type}
                    </text>
                  </g>
                );
              })}

              {/* Draggable Character Bubbles with Portraits */}
              {graphNodes.map(({ character, x, y }) => {
                const isSelected = selectedCharId === character.id;
                const isDragging = draggingId === character.id;
                const isDimmed =
                  isolateSelected &&
                  selectedCharId !== null &&
                  !isSelected &&
                  !filteredRelationships.some(
                    (r) => r.sourceId === character.id || r.targetId === character.id
                  );

                return (
                  <g
                    key={character.id}
                    transform={`translate(${x}, ${y})`}
                    onPointerDown={(e) => handleNodePointerDown(e, character, x, y)}
                    onPointerMove={handleNodePointerMove}
                    onPointerUp={(e) => finishNodeDrag(e, character, false)}
                    onPointerCancel={(e) => finishNodeDrag(e, character, true)}
                    onClick={(e) => e.stopPropagation()}
                    className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
                    opacity={isDimmed ? 0.32 : 1}
                  >
                    {/* Generous invisible touch hit target for mobile thumbs */}
                    <circle r={NODE_RADIUS + 12} fill="transparent" />

                    {/* Active halo ring */}
                    {isSelected && (
                      <circle
                        r={NODE_RADIUS + 8}
                        fill="none"
                        stroke={template.palette.darkSwatchHex}
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        opacity={0.85}
                      />
                    )}

                    {/* Bubble frame */}
                    <circle
                      r={NODE_RADIUS}
                      className="fill-white dark:fill-[#1A1E27]"
                      stroke={
                        isSelected || isDragging
                          ? template.palette.swatchHex
                          : '#A8A29E'
                      }
                      strokeWidth={isSelected || isDragging ? 3 : 1.75}
                    />

                    {/* Portrait image or Monogram */}
                    {character.avatarUrl ? (
                      <image
                        href={character.avatarUrl}
                        x={-(NODE_RADIUS - 3)}
                        y={-(NODE_RADIUS - 3)}
                        width={(NODE_RADIUS - 3) * 2}
                        height={(NODE_RADIUS - 3) * 2}
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#avatar-clip-${character.id})`}
                      />
                    ) : (
                      <text
                        y={4.5}
                        textAnchor="middle"
                        className="fill-stone-900 dark:fill-zinc-100 text-sm font-semibold font-display pointer-events-none"
                      >
                        {character.name.slice(0, 2).toUpperCase()}
                      </text>
                    )}

                    {/* Character name caption */}
                    <rect
                      x={-72}
                      y={NODE_RADIUS + 6}
                      width={144}
                      height={22}
                      rx={5}
                      className="fill-white/95 dark:fill-[#0B0D11]/95 stroke-stone-200/70 dark:stroke-zinc-800"
                      strokeWidth={0.8}
                    />
                    <text
                      y={NODE_RADIUS + 20}
                      textAnchor="middle"
                      className="fill-stone-900 dark:fill-zinc-100 text-[11px] font-semibold pointer-events-none"
                    >
                      {character.name.length > 18
                        ? `${character.name.slice(0, 17)}…`
                        : character.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      ) : (
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-10 text-center">
          <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
            Add characters first to build your interactive relationship canvas.
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
            Once you add cast members, you can drag their portrait bubbles, link relationships, and double-tap any bubble to edit.
          </p>
        </div>
      )}

      {/* Filter Bar + Structured Relationship Ledger */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search characters, dynamics, or standing..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <select
            aria-label="Filter by relationship type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | RelationshipType)}
            className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] px-3 py-2 text-xs font-medium text-stone-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
          >
            {RELATIONSHIP_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Bond Types' : t}
              </option>
            ))}
          </select>
        </div>

        {filteredRelationships.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 p-10 text-center">
            <p className="text-sm text-stone-500 dark:text-zinc-400">
              {story.relationships.length === 0
                ? 'No relationships logged yet. Click “Add Relationship” above to connect two bubbles.'
                : 'No relationships match your active filter.'}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-zinc-800 text-xs text-stone-500 dark:text-zinc-400 bg-stone-50/50 dark:bg-zinc-900/40">
                    <th className="py-3 px-6 font-medium">Connection</th>
                    <th className="py-3 px-4 font-medium">Type & Standing</th>
                    <th className="py-3 px-4 font-medium">Since</th>
                    <th className="py-3 px-4 font-medium">Dynamic & Notes</th>
                    <th className="py-3 px-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80 text-sm">
                  {filteredRelationships.map((rel) => {
                    const src = charMap.get(rel.sourceId);
                    const tgt = charMap.get(rel.targetId);
                    const standingStyle =
                      STANDING_STROKE[rel.standing] ?? STANDING_STROKE.Trusted;

                    return (
                      <tr
                        key={rel.id}
                        className="hover:bg-stone-50/80 dark:hover:bg-zinc-800/35 transition-colors"
                      >
                        <td className="py-3.5 px-6 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => src && onJumpToCharacter(src.id)}
                            className="font-semibold text-stone-900 dark:text-zinc-100 hover:underline cursor-pointer"
                          >
                            {src?.name ?? 'Unknown'}
                          </button>
                          <span className="mx-2 text-stone-400 dark:text-zinc-500 font-mono">
                            {rel.directional ? '→' : '↔'}
                          </span>
                          <button
                            type="button"
                            onClick={() => tgt && onJumpToCharacter(tgt.id)}
                            className="font-semibold text-stone-900 dark:text-zinc-100 hover:underline cursor-pointer"
                          >
                            {tgt?.name ?? 'Unknown'}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                          <span className="font-medium text-stone-800 dark:text-zinc-200">
                            {rel.type}
                          </span>
                          <span className="mx-1.5 text-stone-300 dark:text-zinc-600">·</span>
                          <span className={`font-semibold ${standingStyle.textClass}`}>
                            {rel.standing}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono tabular-nums text-stone-500 dark:text-zinc-400">
                          {rel.sinceChapter}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-stone-600 dark:text-zinc-400 max-w-md">
                          {rel.description || '—'}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditRelationship(rel)}
                              aria-label="Edit relationship"
                              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRelationship(rel.id)}
                              aria-label="Delete relationship"
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Double-Click / Edit Bubble Quick Modal (Portrait Upload + Inline Character Edit) */}
      {editingBubbleChar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bubble-editor-title"
          onClick={() => setEditingBubbleChar(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <h2 id="bubble-editor-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
                  Edit Character Bubble
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Update bubble portrait (max {MAX_PORTRAIT_LABEL}) and quick character details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBubbleChar(null)}
                aria-label="Close bubble editor"
                className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBubbleEditor} className="px-6 py-5 space-y-4">
              {/* Circular Portrait Preview + Upload */}
              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 rounded-full border-2 overflow-hidden flex items-center justify-center shrink-0 bg-stone-100 dark:bg-zinc-900"
                  style={{ borderColor: template.palette.swatchHex }}
                >
                  {bubbleAvatar ? (
                    <img
                      src={bubbleAvatar}
                      alt={bubbleName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-xl font-semibold text-stone-500 dark:text-zinc-400">
                      {(bubbleName.trim() || '?').slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 min-w-0">
                  <input
                    ref={portraitInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleBubblePortraitUpload}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => portraitInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {bubbleAvatar ? 'Change Portrait' : 'Add Portrait'}
                    </button>
                    {bubbleAvatar && (
                      <button
                        type="button"
                        onClick={() => setBubbleAvatar('')}
                        className="text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                    JPG, PNG, or WebP · Max {MAX_PORTRAIT_LABEL} (auto-cropped into bubble)
                  </p>
                  {portraitError && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                      {portraitError}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="bubble-name" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Name *
                  </label>
                  <input
                    id="bubble-name"
                    type="text"
                    required
                    value={bubbleName}
                    onChange={(e) => setBubbleName(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
                <div>
                  <label htmlFor="bubble-alias" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Alias / Title
                  </label>
                  <input
                    id="bubble-alias"
                    type="text"
                    value={bubbleAlias}
                    onChange={(e) => setBubbleAlias(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
                <div>
                  <label htmlFor="bubble-status" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Present Status
                  </label>
                  <input
                    id="bubble-status"
                    type="text"
                    value={bubbleStatus}
                    onChange={(e) => setBubbleStatus(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
                <div>
                  <label htmlFor="bubble-location" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Current Location
                  </label>
                  <input
                    id="bubble-location"
                    type="text"
                    value={bubbleLocation}
                    onChange={(e) => setBubbleLocation(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bubble-notes" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                  Quick Relationship / Continuity Notes
                </label>
                <textarea
                  id="bubble-notes"
                  rows={2}
                  value={bubbleNotes}
                  onChange={(e) => setBubbleNotes(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingBubbleChar(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${template.palette.buttonBgClass}`}
                >
                  Save Bubble
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
