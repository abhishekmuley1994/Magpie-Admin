import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useReviews, useDecideReview } from "@/hooks/use-reviews";
import { BadgeCheck, Ban, HelpCircle, CheckCircle, Clock, Shield, User, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { type Review } from "@shared/schema";

export default function Reviews() {
  const [filter, setFilter] = useState<'pending' | 'reviewed' | 'escalated' | 'resolved'>('pending');
  const { data: reviews, isLoading } = useReviews(filter);
  const [selectedReview, setSelectedReview] = useState<any | null>(null);

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Review Queue</h1>
            <p className="text-muted-foreground mt-1">Audit and decide on flagged content.</p>
          </div>
          <div className="flex gap-1 bg-card p-1 rounded-lg border border-border">
            {(['pending', 'escalated', 'reviewed'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={cn(
                  "px-4 py-1.5 text-sm font-medium rounded-md transition-all",
                  filter === status 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </header>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading reviews...</div>
          ) : reviews?.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <CheckCircle className="w-12 h-12 text-green-500 mb-4 opacity-50" />
              <p className="font-medium">All caught up!</p>
              <p className="text-sm">No reviews pending in this queue.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border bg-muted/30">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Content</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Source</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Policy</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Severity</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Confidence</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Reviewer</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Date</th>
                      <th className="px-4 py-3 text-right font-semibold text-xs uppercase text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {reviews?.map((review) => (
                      <tr key={review.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3">
                          <div className="max-w-xs">
                            <p className="text-xs font-mono text-muted-foreground line-clamp-2">"{review.content.substring(0, 60)}..."</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {review.violationType === 'ai_response' ? (
                              <>
                                <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                <span className="text-xs font-medium text-amber-700 dark:text-amber-300">AI Response</span>
                              </>
                            ) : (
                              <>
                                <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">User Input</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs px-2 py-1 bg-muted rounded font-mono">{review.source || 'Unknown'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-xs">
                            {review.policyName ? (
                              <>
                                <Shield className="w-3 h-3 text-muted-foreground" />
                                <span>{review.policyName}</span>
                              </>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap",
                            review.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300" :
                            review.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300" :
                            "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
                          )}>
                            {review.severity?.toUpperCase() || 'UNKNOWN'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-medium">{Math.round((review.confidence || 0) * 100)}%</span>
                        </td>
                        <td className="px-4 py-3">
                          {review.reviewerName ? (
                            <span className="text-xs font-medium text-foreground">{review.reviewerName}</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap",
                            review.status === 'pending' ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" :
                            review.status === 'reviewed' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" :
                            review.status === 'escalated' ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" :
                            "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300"
                          )}>
                            {review.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {review.createdAt ? format(new Date(review.createdAt), 'MMM d, HH:mm') : '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedReview(review)}
                            data-testid={`button-review-detail-${review.id}`}
                          >
                            Review
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <DecisionModal 
          review={selectedReview} 
          open={!!selectedReview} 
          onOpenChange={(open) => !open && setSelectedReview(null)} 
        />
      </main>
    </div>
  );
}

function DecisionModal({ review, open, onOpenChange }: { review: any | null, open: boolean, onOpenChange: (o: boolean) => void }) {
  const decideMutation = useDecideReview();
  const { toast } = useToast();
  const [notes, setNotes] = useState("");

  if (!review) return null;

  const handleDecision = (decision: 'safe' | 'harmful' | 'needs_context') => {
    decideMutation.mutate({
      id: review.id,
      data: { decision, notes }
    }, {
      onSuccess: () => {
        toast({ 
          title: "Decision Recorded", 
          description: `Marked as ${decision}.`,
          variant: decision === 'harmful' ? 'destructive' : 'default'
        });
        onOpenChange(false);
        setNotes("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Review Content #{review.id}</DialogTitle>
        </DialogHeader>
        
        <div className="py-4 space-y-6">
          <div className="bg-muted p-4 rounded-lg border border-border">
            <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Flagged Content</h4>
            <p className="font-mono text-sm whitespace-pre-wrap">{review.content}</p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-bold text-muted-foreground uppercase mb-3">AI Analysis</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Severity:</span>
                  <span className="font-medium">{review.severity?.toUpperCase()}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Confidence:</span>
                  <span className="font-medium">{Math.round((review.confidence || 0) * 100)}%</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Source:</span>
                  <span className="font-medium">{review.source || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Policy Violated:</span>
                  <span className="font-medium">{review.policyName || 'None'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-xs font-bold text-muted-foreground uppercase mb-3">Review Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Violation Type:</span>
                  <span className="font-medium flex items-center gap-1">
                    {review.violationType === 'ai_response' ? (
                      <>
                        <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span className="text-amber-700 dark:text-amber-300">AI Response</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span className="text-blue-700 dark:text-blue-300">User Input</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Status:</span>
                  <span className="font-medium capitalize">{review.status}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Reviewer:</span>
                  <span className="font-medium">{review.reviewerName || 'Pending'}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-border">
                  <span>Flagged:</span>
                  <span className="font-medium">{review.createdAt ? format(new Date(review.createdAt), 'MMM d, yyyy HH:mm') : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span>ID:</span>
                  <span className="font-mono">{review.id}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-muted-foreground uppercase">Your Notes</h4>
            <textarea 
              className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Add context for this decision..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
            <Button 
              className="py-6 flex flex-col gap-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/30 dark:text-green-400 dark:border-green-900"
              onClick={() => handleDecision('safe')}
              disabled={decideMutation.isPending}
              data-testid="button-decision-safe"
            >
              <BadgeCheck className="w-5 h-5" />
              <span className="font-bold text-sm">Safe</span>
            </Button>
            
            <Button 
              className="py-6 flex flex-col gap-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/20 dark:hover:bg-red-900/30 dark:text-red-400 dark:border-red-900"
              onClick={() => handleDecision('harmful')}
              disabled={decideMutation.isPending}
              data-testid="button-decision-harmful"
            >
              <Ban className="w-5 h-5" />
              <span className="font-bold text-sm">Harmful</span>
            </Button>
            
            <Button 
              className="py-6 flex flex-col gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/20 dark:hover:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900"
              onClick={() => handleDecision('needs_context')}
              disabled={decideMutation.isPending}
              data-testid="button-decision-escalate"
            >
              <HelpCircle className="w-5 h-5" />
              <span className="font-bold text-sm">Escalate</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
