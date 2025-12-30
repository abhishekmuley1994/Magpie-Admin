import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useProject } from "@/App";
import { ChevronDown, Activity, Clock, DollarSign, BarChart3, Zap, LineChart, PieChart, TrendingUp, Target, AlertCircle, CheckCircle2, XCircle, Cpu, ArrowRight, Settings } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { POLICY_TEMPLATES } from "@shared/policy-templates";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { LlmEvent } from "@shared/schema";

const OBSERVABILITY_TEMPLATES = POLICY_TEMPLATES.filter(t => t.category_group === 'Observability');

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'request-tracing': Activity,
  'token-granularity': Zap,
  'timing-breakdowns': Clock,
  'quality-metrics': BarChart3,
  'reliability-tracking': Target,
  'comparative-analysis': LineChart,
  'realtime-cost-tracking': DollarSign,
  'resource-optimization': TrendingUp,
  'roi-measurement': PieChart,
};

function formatCost(cost: number | null): string {
  if (cost === null) return "-";
  if (cost < 0.001) return `$${cost.toFixed(6)}`;
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(4)}`;
}

function formatLatency(ms: number | null): string {
  if (ms === null) return "-";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function formatTokens(tokens: number | null): string {
  if (tokens === null) return "-";
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return tokens.toString();
}

function EventDetailDialog({ event, open, onClose }: { event: LlmEvent | null; open: boolean; onClose: () => void }) {
  if (!event) return null;
  
  const metadata = event.metadata as Record<string, string> | null;
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5" />
            Request Details
          </DialogTitle>
          <DialogDescription>
            {event.requestId}
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Request Tracing
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Request ID</span>
                    <span className="font-mono text-xs">{event.requestId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Model</span>
                    <span>{event.modelName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Version</span>
                    <span className="text-xs">{event.modelVersion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Provider</span>
                    <Badge variant="outline" className="text-xs">{event.provider}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Finish Reason</span>
                    <Badge variant={event.finishReason === 'stop' ? 'default' : 'destructive'} className="text-xs">
                      {event.finishReason}
                    </Badge>
                  </div>
                  {metadata && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">User</span>
                        <span className="text-xs">{metadata.user || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">App</span>
                        <span className="text-xs">{metadata.app || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Environment</span>
                        <Badge variant="outline" className="text-xs">{metadata.environment || '-'}</Badge>
                      </div>
                    </>
                  )}
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Latency Metrics
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Latency</span>
                    <span className="font-semibold">{formatLatency(event.totalLatencyMs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time to First Token</span>
                    <span>{formatLatency(event.timeToFirstTokenMs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Generation Time</span>
                    <span>{formatLatency(event.generationTimeMs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network Latency</span>
                    <span>{formatLatency(event.networkLatencyMs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Queue Wait</span>
                    <span>{formatLatency(event.queueWaitTimeMs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tokens/Second</span>
                    <span>{event.tokensPerSecond?.toFixed(1) || '-'}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Token Usage
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Input Tokens</span>
                    <span>{formatTokens(event.inputTokens)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Output Tokens</span>
                    <span>{formatTokens(event.outputTokens)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Tokens</span>
                    <span className="font-semibold">{formatTokens(event.totalTokens)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Context Utilization</span>
                    <span className={cn(
                      event.contextWindowUtilization && event.contextWindowUtilization > 80 ? "text-red-600" : ""
                    )}>
                      {event.contextWindowUtilization?.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Truncated</span>
                    <span>{event.truncated ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Cost
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Input Cost</span>
                    <span>{formatCost(event.inputCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Output Cost</span>
                    <span>{formatCost(event.outputCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Cost</span>
                    <span className="font-semibold text-green-600">{formatCost(event.totalCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Currency</span>
                    <span>{event.currency}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Quality Metrics
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Completion Success</span>
                    {event.completionSuccess ? 
                      <CheckCircle2 className="h-4 w-4 text-green-600" /> : 
                      <XCircle className="h-4 w-4 text-red-600" />
                    }
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Format Compliance</span>
                    {event.formatCompliance ? 
                      <CheckCircle2 className="h-4 w-4 text-green-600" /> : 
                      <XCircle className="h-4 w-4 text-red-600" />
                    }
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Instruction Following</span>
                    {event.instructionFollowing ? 
                      <CheckCircle2 className="h-4 w-4 text-green-600" /> : 
                      <XCircle className="h-4 w-4 text-red-600" />
                    }
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">On-Topic Relevance</span>
                    {event.onTopicRelevance ? 
                      <CheckCircle2 className="h-4 w-4 text-green-600" /> : 
                      <XCircle className="h-4 w-4 text-red-600" />
                    }
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Response Length</span>
                    <span>{event.responseLength?.toLocaleString() || '-'} chars</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Configuration
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Temperature</span>
                    <span>{event.temperature?.toFixed(2) || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Top P</span>
                    <span>{event.topP?.toFixed(2) || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Tokens</span>
                    <span>{event.maxTokens?.toLocaleString() || '-'}</span>
                  </div>
                </div>
              </Card>
            </div>

            {event.hasError && (
              <Card className="p-4 border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-900">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2 text-red-700 dark:text-red-400">
                  <AlertCircle className="h-4 w-4" />
                  Error Information
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Error Type</span>
                    <Badge variant="destructive">{event.errorType}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">HTTP Status</span>
                    <span className="text-red-600">{event.httpStatusCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Retryable</span>
                    <span>{event.retryable ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fallback Attempted</span>
                    <span>{event.fallbackAttempted ? 'Yes' : 'No'}</span>
                  </div>
                  {event.fallbackAttempted && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fallback Success</span>
                      <span>{event.fallbackSuccess ? 'Yes' : 'No'}</span>
                    </div>
                  )}
                  <div className="pt-2">
                    <span className="text-muted-foreground block mb-1">Error Message</span>
                    <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded text-red-800 dark:text-red-300 text-xs font-mono">
                      {event.errorMessage}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {!event.hasError && (
              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Model Behavior
                </h4>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block">Sentiment</span>
                    <Badge variant="outline" className="mt-1">{event.responseSentiment || '-'}</Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Tone</span>
                    <Badge variant="outline" className="mt-1">{event.responseTone || '-'}</Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Certainty</span>
                    <Badge variant="outline" className="mt-1">{event.certaintyLevel || '-'}</Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Verbosity</span>
                    <Badge variant="outline" className="mt-1">{event.verbosity || '-'}</Badge>
                  </div>
                </div>
              </Card>
            )}

            <Card className="p-4">
              <h4 className="text-sm font-medium mb-3">Input Prompt</h4>
              <div className="p-3 bg-muted/50 rounded text-sm font-mono whitespace-pre-wrap">
                {event.inputPrompt || '-'}
              </div>
            </Card>

            {event.systemPrompt && (
              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3">System Prompt</h4>
                <div className="p-3 bg-muted/50 rounded text-sm font-mono whitespace-pre-wrap">
                  {event.systemPrompt}
                </div>
              </Card>
            )}

            {event.outputResponse && (
              <Card className="p-4">
                <h4 className="text-sm font-medium mb-3">Output Response</h4>
                <div className="p-3 bg-muted/50 rounded text-sm whitespace-pre-wrap">
                  {event.outputResponse}
                </div>
              </Card>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export default function Observability() {
  const { projectId } = useProject();
  
  const [selectedEvent, setSelectedEvent] = useState<LlmEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(
    () => new Set(OBSERVABILITY_TEMPLATES.flatMap(t => t.options?.filter(o => o.checked).map(o => o.id) || []))
  );

  const { data: events = [], isLoading } = useQuery<LlmEvent[]>({
    queryKey: ['/api/projects', projectId, 'llm-events'],
    enabled: !!projectId,
  });

  const toggleOption = (optionId: string) => {
    const newSelected = new Set(selectedOptions);
    if (newSelected.has(optionId)) {
      newSelected.delete(optionId);
    } else {
      newSelected.add(optionId);
    }
    setSelectedOptions(newSelected);
  };

  const handleEventClick = (event: LlmEvent) => {
    setSelectedEvent(event);
    setDetailOpen(true);
  };

  const successCount = events.filter(e => e.completionSuccess).length;
  const errorCount = events.filter(e => e.hasError).length;
  const totalCost = events.reduce((sum, e) => sum + (e.totalCost || 0), 0);
  const avgLatency = events.length > 0 
    ? events.reduce((sum, e) => sum + (e.totalLatencyMs || 0), 0) / events.length 
    : 0;

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold" data-testid="text-observability-title">Observability</h1>
        <p className="text-muted-foreground mt-1">
          Track and analyze all LLM conversations with detailed metrics for performance, cost, and quality.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Requests</p>
              <p className="text-lg font-semibold">{events.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
              <p className="text-lg font-semibold">
                {events.length > 0 ? ((successCount / events.length) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Cost</p>
              <p className="text-lg font-semibold">{formatCost(totalCost)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Latency</p>
              <p className="text-lg font-semibold">{formatLatency(avgLatency)}</p>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="events" className="w-full">
        <TabsList>
          <TabsTrigger value="events" data-testid="tab-events">
            <Activity className="h-4 w-4 mr-2" />
            Event Log
          </TabsTrigger>
          <TabsTrigger value="config" data-testid="tab-config">
            <Settings className="h-4 w-4 mr-2" />
            Monitoring Config
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="mt-4">
          <Card>
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No LLM events recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="text-left p-3 font-medium">Timestamp</th>
                      <th className="text-left p-3 font-medium">Request ID</th>
                      <th className="text-left p-3 font-medium">Model</th>
                      <th className="text-left p-3 font-medium">Provider</th>
                      <th className="text-left p-3 font-medium">Status</th>
                      <th className="text-right p-3 font-medium">Latency</th>
                      <th className="text-right p-3 font-medium">Tokens</th>
                      <th className="text-right p-3 font-medium">Cost</th>
                      <th className="text-center p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => (
                      <tr 
                        key={event.id} 
                        className="border-b border-border/50 hover:bg-muted/30 cursor-pointer"
                        onClick={() => handleEventClick(event)}
                        data-testid={`row-event-${event.id}`}
                      >
                        <td className="p-3 text-muted-foreground text-xs">
                          {event.timestamp ? new Date(event.timestamp).toLocaleString() : '-'}
                        </td>
                        <td className="p-3 font-mono text-xs">{event.requestId}</td>
                        <td className="p-3">
                          <span className="font-medium">{event.modelName}</span>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline" className="text-xs">{event.provider}</Badge>
                        </td>
                        <td className="p-3">
                          {event.hasError ? (
                            <Badge variant="destructive" className="text-xs">
                              <XCircle className="h-3 w-3 mr-1" />
                              {event.errorType}
                            </Badge>
                          ) : (
                            <Badge variant="default" className="text-xs bg-green-600">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              {event.finishReason}
                            </Badge>
                          )}
                        </td>
                        <td className="p-3 text-right font-mono">
                          {formatLatency(event.totalLatencyMs)}
                        </td>
                        <td className="p-3 text-right font-mono">
                          {formatTokens(event.totalTokens)}
                        </td>
                        <td className="p-3 text-right font-mono text-green-600 dark:text-green-400">
                          {formatCost(event.totalCost)}
                        </td>
                        <td className="p-3 text-center">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEventClick(event);
                            }}
                            data-testid={`button-view-event-${event.id}`}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="config" className="mt-4">
          <Card className="overflow-hidden">
            <Accordion type="multiple" defaultValue={OBSERVABILITY_TEMPLATES.map(t => t.id)} className="w-full">
              {OBSERVABILITY_TEMPLATES.map((template) => {
                const IconComponent = CATEGORY_ICONS[template.id] || Activity;
                return (
                  <AccordionItem key={template.id} value={template.id} className="border-b border-border/50 last:border-b-0">
                    <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/20 transition-colors group text-sm" data-testid={`accordion-template-${template.id}`}>
                      <div className="flex items-start gap-3 text-left w-full">
                        <div className="p-1.5 rounded bg-muted">
                          <IconComponent className="h-4 w-4 text-foreground/70" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-medium text-foreground">{template.title}</h4>
                            <span className={cn(
                              "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap",
                              template.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300" :
                              template.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300" :
                              template.severity === 'medium' ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300" :
                              "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
                            )}>
                              {template.severity}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{template.description}</p>
                        </div>
                        <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180 mt-1 shrink-0" />
                      </div>
                    </AccordionTrigger>
                    
                    <AccordionContent className="px-6 py-4 bg-muted/10">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-foreground font-medium mb-2">Why it matters:</p>
                          <div className="text-sm text-muted-foreground bg-background rounded p-3 border border-border/50">
                            {template.rules}
                          </div>
                        </div>
                        
                        {template.options && template.options.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm text-foreground font-medium">Tracking Options:</p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {template.options.map((option) => {
                                const isSelected = selectedOptions.has(option.id);
                                return (
                                  <div 
                                    key={option.id} 
                                    className="flex items-center gap-3 p-2.5 rounded bg-background border border-border/30 hover:bg-muted/10 transition-colors cursor-pointer" 
                                    onClick={() => toggleOption(option.id)}
                                  >
                                    <input
                                      type="checkbox"
                                      id={option.id}
                                      checked={isSelected}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        toggleOption(option.id);
                                      }}
                                      className="h-4 w-4 rounded border-input cursor-pointer"
                                      data-testid={`checkbox-option-${option.id}`}
                                    />
                                    <label htmlFor={option.id} className="text-sm text-foreground cursor-pointer font-medium flex-1">
                                      {option.label}
                                    </label>
                                    {isSelected && (
                                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded border border-green-200 dark:border-green-900">
                                        Enabled
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </Card>
        </TabsContent>
      </Tabs>

      <EventDetailDialog 
        event={selectedEvent} 
        open={detailOpen} 
        onClose={() => setDetailOpen(false)} 
      />
    </div>
  );
}
