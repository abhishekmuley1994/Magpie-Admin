import { useState } from "react";
import { ChevronDown, Activity, Clock, DollarSign, BarChart3, Zap, LineChart, PieChart, TrendingUp, Target } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { POLICY_TEMPLATES } from "@shared/policy-templates";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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

export default function Observability() {
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(
    () => new Set(OBSERVABILITY_TEMPLATES.flatMap(t => t.options?.filter(o => o.checked).map(o => o.id) || []))
  );

  const toggleOption = (optionId: string) => {
    const newSelected = new Set(selectedOptions);
    if (newSelected.has(optionId)) {
      newSelected.delete(optionId);
    } else {
      newSelected.add(optionId);
    }
    setSelectedOptions(newSelected);
  };

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold" data-testid="text-observability-title">Observability</h1>
        <p className="text-muted-foreground mt-1">
          Configure comprehensive monitoring for your LLM operations including tracing, performance metrics, and cost tracking.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Request Tracing</p>
              <p className="text-lg font-semibold">3 Templates</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <BarChart3 className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Performance Monitoring</p>
              <p className="text-lg font-semibold">3 Templates</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cost Intelligence</p>
              <p className="text-lg font-semibold">3 Templates</p>
            </div>
          </div>
        </Card>
      </div>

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
    </div>
  );
}
