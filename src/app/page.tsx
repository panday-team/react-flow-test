"use client";

import "@xyflow/react/dist/style.css";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  type Connection,
  type Edge,
  type NodeTypes,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";

import {
  RoadmapNode,
  type RoadmapNodeData,
  type RoadmapNodeType,
} from "@/components/roadmap-node";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

const roadmapStages: Array<{
  id: RoadmapNodeType["id"];
  label: string;
  summary: string;
  details: string[];
}> = [
  {
    id: "choose-path",
    label: "Choose Your Entry Path",
    summary:
      "Confirm prerequisites, explore funding and decide how you will start the trade.",
    details: [
      "Review construction electrician requirements: 40 weeks of technical training over four levels plus 6,000 hours of work-based learning lead to Red Seal certification.",
      "Confirm that you meet math, physics and English prerequisites and research Vancouver-area training seats before they fill.",
      "Sketch your budget early - compare Youth Train in Trades, public foundation programs, and sponsored apprenticeships to choose the launch option that fits best.",
    ],
  },
  {
    id: "foundation-program",
    label: "Foundation Program",
    summary: "24-week pre-apprentice training that grants Level 1 credit.",
    details: [
      "Apply to a SkilledTradesBC-recognized foundation cohort (e.g., BCIT, Camosun, NIC). Graduates receive Construction Electrician Level 1 technical credit and 350 work-based hours toward apprenticeship.",
      "Use the time to build safety habits, blueprint reading, Canadian Electrical Code basics, and wiring projects that make you job-ready.",
      "Line up employer interviews before graduation so you can transition straight into a registered apprenticeship.",
    ],
  },
  {
    id: "direct-entry",
    label: "Direct Entry Apprentice",
    summary: "Get hired, then register with SkilledTradesBC together.",
    details: [
      "Secure a sponsor employer willing to supervise your on-the-job training and release you for each 10-week technical block.",
      "Create SkilledTradesBC Portal accounts for you and your sponsor; submit the online Apprentice & Sponsor Registration to receive your SkilledTradesBC ID.",
      "Keep the registration card your sponsor signs with you - sites may ask for proof that you are a registered apprentice under the Skilled Trades Certification rules.",
    ],
  },
  {
    id: "youth-ace-it",
    label: "High School Youth (ACE-IT)",
    summary: "Complete Level 1 while earning Grade 11/12 credits.",
    details: [
      "Apply through your school district's Youth Train in Trades or ACE-IT stream to attend BCIT or another partner campus tuition-free for Electrical Foundation.",
      "Meet academic benchmarks (English 12, Math 11, and Physics 11/12 at roughly 75%) and pass the district interview to be selected.",
      "Graduate with dual credit, SkilledTradesBC registration, and a head start on employer connections for summer work experience.",
    ],
  },
  {
    id: "level-1",
    label: "Level 1 Technical Training",
    summary: "10-week, 300-hour block that cements core theory.",
    details: [
      "Book Level 1 early - Vancouver providers fill months in advance. Plan to be in class full-time while logging on-the-job hours before and after school.",
      "Focus on circuit fundamentals, raceways, single-phase systems, and code calculations. Passing the standardized Level 1 exam keeps you on schedule for annual advancement.",
      "Report work-based training hours through the SkilledTradesBC Portal so your record stays current for certification and grants.",
    ],
  },
  {
    id: "level-2",
    label: "Level 2 Technical Training",
    summary: "Advance three-phase theory while hour logging continues.",
    details: [
      "Schedule your second 300-hour block once you have roughly 1,500 on-the-job hours and your employer confirms readiness.",
      "Master three-phase distribution, transformers and motor controls while preparing for the Level 2 Standardized Level Exam.",
      "Submit hour updates and training confirmations in the portal to stay compliant with Skilled Trades Certification requirements.",
    ],
  },
  {
    id: "level-3",
    label: "Level 3 Technical Training",
    summary: "Tackle advanced systems and supervisory skills.",
    details: [
      "Plan for another 300-hour block that deepens troubleshooting, complex motor controls, and code application on larger projects.",
      "Leverage Apprenticeship Advisors if you need help interpreting competency requirements or preparing for the Level 3 exam.",
      "Continue logging hours toward the 6,000-hour requirement as you complete Level 3.",
    ],
  },
  {
    id: "level-4",
    label: "Level 4 & Specialization",
    summary: "Finalize technical training and pick construction focus.",
    details: [
      "Complete the final 300-hour block (Level 4) focused on complex distribution, fire alarm, life-safety systems, and project coordination.",
      "Confirm you are registered in the Construction Electrician stream so your training aligns with the Red Seal exam blueprint.",
      "Ensure your total work-based hours are approaching the 6,000-hour requirement as you exit Level 4.",
    ],
  },
  {
    id: "red-seal",
    label: "Red Seal Exam Prep",
    summary: "Book the Interprovincial exam and finalize hours.",
    details: [
      "Register for the Red Seal Construction Electrician exam; note the Canadian Electrical Code edition in effect (2021 code until May 31, 2025, 2024 code after June 1, 2025).",
      "Use SkilledTradesBC formula sheets, exam breakdowns and refresher courses if you need targeted review before test day.",
      "Double-check that your logged work-based training totals at least 6,000 hours before you sit the exam.",
    ],
  },
  {
    id: "journeyperson",
    label: "Journeyperson & Beyond",
    summary: "Submit certification paperwork and plan next steps.",
    details: [
      "Have your sponsor file the Recommendation for Certification (RFC) in the portal once you pass the exam so SkilledTradesBC can issue your credential package.",
      "Carry proof of certification or active apprenticeship to stay compliant with B.C.'s Skilled Trades Certification rules on job sites.",
      "Explore endorsements (e.g., Marine, FSR) or mentoring apprentices to keep career momentum.",
    ],
  },
];

const nodePositions: Record<RoadmapNodeType["id"], { x: number; y: number }> = {
  "choose-path": { x: 0, y: 0 },
  "foundation-program": { x: -520, y: 380 },
  "direct-entry": { x: 0, y: 420 },
  "youth-ace-it": { x: 520, y: 380 },
  "level-1": { x: 0, y: 760 },
  "level-2": { x: 0, y: 1060 },
  "level-3": { x: 0, y: 1360 },
  "level-4": { x: 0, y: 1660 },
  "red-seal": { x: 0, y: 1960 },
  journeyperson: { x: 0, y: 2260 },
};

const initialNodes: RoadmapNodeType[] = roadmapStages.map((stage) => ({
  id: stage.id,
  type: "roadmap",
  position: nodePositions[stage.id],
  data: {
    label: stage.label,
    summary: stage.summary,
    details: [...stage.details],
  },
}));

const initialEdges: Edge[] = [
  {
    id: "e-start-foundation",
    source: "choose-path",
    target: "foundation-program",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-start-direct",
    source: "choose-path",
    target: "direct-entry",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-start-youth",
    source: "choose-path",
    target: "youth-ace-it",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-foundation-level1",
    source: "foundation-program",
    target: "level-1",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-direct-level1",
    source: "direct-entry",
    target: "level-1",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-youth-level1",
    source: "youth-ace-it",
    target: "level-1",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-level1-level2",
    source: "level-1",
    target: "level-2",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-level2-level3",
    source: "level-2",
    target: "level-3",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-level3-level4",
    source: "level-3",
    target: "level-4",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-level4-red",
    source: "level-4",
    target: "red-seal",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
  {
    id: "e-red-journey",
    source: "red-seal",
    target: "journeyperson",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
  },
];

export default function Home() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => document.documentElement.classList.remove("dark");
  }, []);
  const [nodes, setNodes, onNodesChange] =
    useNodesState<RoadmapNodeType>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [activeStageId, setActiveStageId] = useState<
    RoadmapNodeType["id"] | null
  >(null);

  const activeStage = useMemo(
    () => nodes.find((node) => node.id === activeStageId)?.data,
    [nodes, activeStageId],
  );

  const nodeTypes = useMemo<NodeTypes>(
    () => ({
      roadmap: RoadmapNode,
    }),
    [],
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20 },
          },
          eds,
        ),
      ),
    [setEdges],
  );

  const handleNodeClick = useCallback(
    (_: ReactMouseEvent, node: RoadmapNodeType) => {
      setActiveStageId(node.id as RoadmapNodeType["id"]);
    },
    [],
  );

  const handlePaneClick = useCallback(() => setActiveStageId(null), []);
  const nodesWithHandlers = useMemo<RoadmapNodeType[]>(
    () =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          onOpen: () => setActiveStageId(node.id),
        } satisfies RoadmapNodeData,
      })),
    [nodes],
  );

  return (
    <main className="flex min-h-screen flex-col gap-10 bg-background px-6 py-10">
      <header className="mx-auto w-full max-w-5xl space-y-6 text-center text-foreground">
        <h1 className="text-3xl font-semibold text-primary md:text-5xl">
          Panday react flow demo
        </h1>
      </header>
      <section className="mx-auto w-full max-w-5xl">
        <div className="h-[2400px] rounded-3xl border border-primary/20 bg-card/80 p-6 shadow-xl shadow-primary/10">
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodesWithHandlers}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.3, minZoom: 0.3, maxZoom: 1.25 }}
              panOnScroll
              zoomOnScroll={false}
              zoomOnDoubleClick={false}
              nodesDraggable={false}
              elementsSelectable={false}
              nodesConnectable={false}
              connectionMode={ConnectionMode.Loose}
              attributionPosition="bottom-left"
              onNodeClick={handleNodeClick}
              onPaneClick={handlePaneClick}
            >
              <Background color="#1f2a46" variant={BackgroundVariant.Dots} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </ReactFlowProvider>
        </div>
      </section>
      <Dialog
        open={Boolean(activeStage)}
        onOpenChange={(open) => !open && setActiveStageId(null)}
      >
        <DialogContent
          className="max-w-3xl border border-primary/30 bg-card shadow-2xl shadow-primary/10"
          showCloseButton
        >
          {activeStage ? (
            <>
              <DialogHeader className="space-y-2 text-left">
                <DialogTitle className="text-3xl font-semibold text-primary">
                  {activeStage.label}
                </DialogTitle>
                <DialogDescription className="text-foreground/70">
                  {activeStage.summary}
                </DialogDescription>
              </DialogHeader>
              <ul className="space-y-3 text-sm leading-relaxed text-foreground/80">
                {activeStage.details.map((detail, index) => (
                  <li
                    key={`${activeStageId ?? "detail"}-${index}`}
                    className="list-disc pl-5 marker:text-primary"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Got it
                  </Button>
                </DialogClose>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  );
}
