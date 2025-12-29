import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useReviews, useDecideReview } from "@/hooks/use-reviews";
import { BadgeCheck, Ban, HelpCircle, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { type Review } from "@shared/schema";

export default function Reviews() {
  const [filter, setFilter] = useState<'pending' | 'reviewed' | 'escalated' | 'resolved'>('pending');
  const { data: reviews, isLoading } = useReviews(filter);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center p-12 text-muted-foreground">Loading reviews...</div>
          ) : reviews?.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-12 text-muted-foreground bg-card border border-border rounded-xl border-dashed">
              <CheckCircle className="w-12 h-12 text-green-500 mb-4 opacity-50" />
              <p className="font-medium">All caught up!</p>
              <p className="text-sm">No reviews pending in this queue.</p>
            </div>
          ) : (
            reviews?.map((review) => (
              <ReviewCard 
                key={review.id} 
                review={review} 
                onClick={() => setSelectedReview(review)}
              />
            ))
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

function ReviewCard({ review, onClick }: { review: Review, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="bg-card border border-border rounded-xl p-5 hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded-full border",
            review.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200" :
            review.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200" :
            "bg-blue-100 text-blue-700 border-blue-200"
          )}>
            {review.severity?.toUpperCase() || 'UNKNOWN'}
          </span>
          <span className="text-xs text-muted-foreground font-mono">
            {Math.round((review.confidence || 0) * 100)}% Conf.
          </span>
        </div>
        <Clock className="w-4 h-4 text-muted-foreground" />
      </div>
      
      <p className="text-sm font-medium mb-4 line-clamp-3 flex-1 font-mono bg-muted/30 p-2 rounded-md border border-border/50">
        "{review.content}"
      </p>

      <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
        <span>ID: #{review.id}</span>
        <span>{review.createdAt ? format(new Date(review.createdAt), 'MMM d, HH:mm') : '-'}</span>
      </div>
    </div>
  );
}

function DecisionModal({ review, open, onOpenChange }: { review: Review | null, open: boolean, onOpenChange: (o: boolean) => void }) {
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review Content #{review.id}</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-muted p-4 rounded-lg font-mono text-sm border border-border mb-6 whitespace-pre-wrap">
            {review.content}
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">AI Analysis</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Severity:</span>
                  <span className="font-medium text-destructive">{review.severity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence:</span>
                  <span className="font-medium">{Math.round((review.confidence || 0) * 100)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Source:</span>
                  <span className="font-medium">{review.source || 'Unknown'}</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Reviewer Notes</h4>
              <textarea 
                className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Add context for this decision..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2 hover:bg-green-50 hover:text-green-700 hover:border-green-200"
              onClick={() => handleDecision('safe')}
              disabled={decideMutation.isPending}
            >
              <BadgeCheck className="w-6 h-6" />
              <span className="font-bold">Safe</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
              onClick={() => handleDecision('harmful')}
              disabled={decideMutation.isPending}
            >
              <Ban className="w-6 h-6" />
              <span className="font-bold">Harmful</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200"
              onClick={() => handleDecision('needs_context')}
              disabled={decideMutation.isPending}
            >
              <HelpCircle className="w-6 h-6" />
              <span className="font-bold">Escalate</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
