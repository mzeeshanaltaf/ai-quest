"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useStep } from "@/components/lesson/context";

const loading = () => <div className="min-h-72 rounded-card border border-line bg-mist" />;
const lazy = (load: () => Promise<{ default: ComponentType }>) => dynamic(load, { ssr: false, loading });

/** Animations by the name used in the topic manifest and in MDX. */
export const ANIMATIONS = {
  NextTokenLoop: lazy(() => import("./NextTokenLoop")),
  TokenStream: lazy(() => import("./TokenStream")),
  BpeMerges: lazy(() => import("./BpeMerges")),
  ContextSlide: lazy(() => import("./ContextSlide")),
  FactCheckSweep: lazy(() => import("./FactCheckSweep")),
  TrainVsInfer: lazy(() => import("./TrainVsInfer")),
  EmbeddingSpace: lazy(() => import("./EmbeddingSpace")),
  SoftmaxBars: lazy(() => import("./SoftmaxBars")),
  NucleusCut: lazy(() => import("./NucleusCut")),
  StrawberryTokens: lazy(() => import("./StrawberryTokens")),
  RequestRoundTrip: lazy(() => import("./RequestRoundTrip")),
  TransformerFlow: lazy(() => import("./TransformerFlow")),
  DataRoutes: lazy(() => import("./DataRoutes")),
  PatchTokens: lazy(() => import("./PatchTokens")),
  SelectionFunnel: lazy(() => import("./SelectionFunnel")),
  PromptSharpen: lazy(() => import("./PromptSharpen")),
  SystemPin: lazy(() => import("./SystemPin")),
  ShotsToPattern: lazy(() => import("./ShotsToPattern")),
  TemplateFill: lazy(() => import("./TemplateFill")),
  ConstrainedDecode: lazy(() => import("./ConstrainedDecode")),
  SchemaCheck: lazy(() => import("./SchemaCheck")),
  ValidateGate: lazy(() => import("./ValidateGate")),
  ValidationLayers: lazy(() => import("./ValidationLayers")),
  PromptBloat: lazy(() => import("./PromptBloat")),
  VersionTimeline: lazy(() => import("./VersionTimeline")),
  RuleSplit: lazy(() => import("./RuleSplit")),
  SupportPipeline: lazy(() => import("./SupportPipeline")),
  RagFlow: lazy(() => import("./RagFlow")),
  ChunkSlicer: lazy(() => import("./ChunkSlicer")),
  EmbedTwice: lazy(() => import("./EmbedTwice")),
  CosineCompass: lazy(() => import("./CosineCompass")),
  GroundedOrNot: lazy(() => import("./GroundedOrNot")),
  ParseLayers: lazy(() => import("./ParseLayers")),
  ChunkTags: lazy(() => import("./ChunkTags")),
  VectorRecord: lazy(() => import("./VectorRecord")),
  GraphHop: lazy(() => import("./GraphHop")),
  FilterFunnel: lazy(() => import("./FilterFunnel")),
  TwoListsMerge: lazy(() => import("./TwoListsMerge")),
  RerankShuffle: lazy(() => import("./RerankShuffle")),
  CiteTrail: lazy(() => import("./CiteTrail")),
  RecallMeter: lazy(() => import("./RecallMeter")),
  KnowledgePipeline: lazy(() => import("./KnowledgePipeline")),
  ToolHandshake: lazy(() => import("./ToolHandshake")),
  CallRoundTrip: lazy(() => import("./CallRoundTrip")),
  LoopOrbit: lazy(() => import("./LoopOrbit")),
  ThinkActObserve: lazy(() => import("./ThinkActObserve")),
  StateLedger: lazy(() => import("./StateLedger")),
  PlanBoard: lazy(() => import("./PlanBoard")),
  MemoryShelves: lazy(() => import("./MemoryShelves")),
  FlowShapes: lazy(() => import("./FlowShapes")),
  RouterSwitch: lazy(() => import("./RouterSwitch")),
  BackoffClock: lazy(() => import("./BackoffClock")),
  ApprovalGate: lazy(() => import("./ApprovalGate")),
  GraphRun: lazy(() => import("./GraphRun")),
  HandoffRelay: lazy(() => import("./HandoffRelay")),
  McpPlug: lazy(() => import("./McpPlug")),
  PrimitiveTrio: lazy(() => import("./PrimitiveTrio")),
  ResearchPipeline: lazy(() => import("./ResearchPipeline")),
  EndpointBlueprint: lazy(() => import("./EndpointBlueprint")),
  StreamRace: lazy(() => import("./StreamRace")),
  FallbackLadder: lazy(() => import("./FallbackLadder")),
  BadgeCheckpoint: lazy(() => import("./BadgeCheckpoint")),
  PermissionGate: lazy(() => import("./PermissionGate")),
  EventLoopJuggle: lazy(() => import("./EventLoopJuggle")),
  JobConveyor: lazy(() => import("./JobConveyor")),
  CacheShelf: lazy(() => import("./CacheShelf")),
  MeaningMatch: lazy(() => import("./MeaningMatch")),
  TokenBucket: lazy(() => import("./TokenBucket")),
  TenantTower: lazy(() => import("./TenantTower")),
  ModelSwitchyard: lazy(() => import("./ModelSwitchyard")),
  GatewayHub: lazy(() => import("./GatewayHub")),
  CostWaterfall: lazy(() => import("./CostWaterfall")),
  SaasStack: lazy(() => import("./SaasStack")),
  CaseDeck: lazy(() => import("./CaseDeck")),
  JudgeBench: lazy(() => import("./JudgeBench")),
  InjectionOverride: lazy(() => import("./InjectionOverride")),
  RuleDisguises: lazy(() => import("./RuleDisguises")),
  GuardrailGates: lazy(() => import("./GuardrailGates")),
};

export default function Animation({ name }: { name: keyof typeof ANIMATIONS }) {
  const { revealed } = useStep();
  const Component = ANIMATIONS[name];
  if (!Component) throw new Error(`Unknown animation "${name}"`);
  return revealed ? <Component /> : null;
}
